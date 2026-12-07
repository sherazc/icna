import { useContext, useEffect, useRef, useState } from "react";
import {
  FormState,
  ModalType,
  type EmployeeTypeDto,
  type OpDayDetailEmployeeGroupDto,
  type OpDayDetailUserProfileDto,
  type OperationDayTeamDto,
  type ScheduleDto,
  type TeamView,
  type TeamViewSpot,
  type UserProfileDto
} from "../../service/service-types";
import { AppContext } from "../../store/context";
import { touchNumber, touchString } from "../../service/utilities";
import "./AssignedUsers.css";
import { isSelfOrContainsAnyRoles } from "../../service/authentication-services";
import { Authenticated } from "../auth/Authenticated";
import { Modal } from "../common/Modal";
import { createPopulatedTeamViews, putUsersInTeamViewSpots, teamsToTeamViews } from "./dashboardServices";
import { getFilteredUnscheduledUsers2, isNameMatches } from "../../service/assignUserService";

interface TeamSpotOption {
  key: string,
  label: string,
  spot: TeamViewSpot
}

interface Props {
  companyId: number,
  group: OpDayDetailEmployeeGroupDto,
  operationDayId: number,
  requiredOperationDayTeams: OperationDayTeamDto[],
  assignedUsers: OpDayDetailUserProfileDto[],
  reloadOpDayDetail: (companyId: number, operationDayId: number) => void
}

export const AssignedUsers: React.FC<Props> = ({ companyId, operationDayId, group, reloadOpDayDetail, requiredOperationDayTeams, assignedUsers }) => {
  const [{ clinicApis, authUserToken }] = useContext(AppContext);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dropDownOpen, setDropDownOpen] = useState<boolean>(false);
  const [unscheduledUsers, setUnscheduledUsers] = useState<UserProfileDto[]>([]);
  const [filter, setFilter] = useState<string>("");
  const [unscheduledUsersState, setUnscheduledUsersState] = useState<FormState>(FormState.FRESH);

  // Team selection modal, shown when the user could fill spots in more than one team
  const [teamModalUser, setTeamModalUser] = useState<UserProfileDto | null>(null);
  const [teamModalOptions, setTeamModalOptions] = useState<TeamSpotOption[]>([]);
  const [teamModalSelectedKey, setTeamModalSelectedKey] = useState<string>("");

  const resetDropDown = () => {
    setDropDownOpen(false);
    setUnscheduledUsers([]);
    setFilter("");
    setUnscheduledUsersState(FormState.FRESH);
  };

  const onClickDropDown = async () => {
    if (dropDownOpen) {
      // Closing
      setDropDownOpen(false);
    } else {
      // Opening
      setDropDownOpen(true);
      inputRef.current?.focus();
      if (unscheduledUsersState === FormState.SUCCESSFUL || unscheduledUsersState === FormState.FAILED) {
        return;
      }
      setUnscheduledUsersState(FormState.IN_PROGRESS);
      try {
        const unscheduledUsersResponse = await clinicApis.usersScheduled(companyId, group.id, operationDayId, false);
        setUnscheduledUsers(unscheduledUsersResponse);
        setUnscheduledUsersState(FormState.SUCCESSFUL);
      } catch (error) {
        console.log(error);
        setUnscheduledUsersState(FormState.FAILED);
      }
    }
  };

  

  const getFilteredUnscheduledUsers = (
    unscheduledUsersArray: UserProfileDto[],
    scheduledUsersArray: OpDayDetailUserProfileDto[],
    filterString: string,
    requiredOpTeams: OperationDayTeamDto[]): UserProfileDto[] => unscheduledUsersArray.filter(unscheduledUser => {

      const first = touchString(unscheduledUser.firstName).toLowerCase();
      const last = touchString(unscheduledUser.lastName).toLowerCase();
      const full = `${first} ${last}`;
      const filterSmall = filterString.toLowerCase();

      const nameMatches = first.indexOf(filterSmall) > -1
        || last.indexOf(filterSmall) > -1
        || full.indexOf(filterSmall) > -1;


      // find required employee types
      const requiredEmployeeTypes: EmployeeTypeDto[] = []
      requiredOpTeams.forEach(requiredOpTeam => {
        for (let i = 0; i < requiredOpTeam.requiredTeamCount; i++) {
          requiredOpTeam.team.teamEmployeeTypes.forEach(teamEmployeeType => {
            for(let j = 0; j < teamEmployeeType.requiredEmployeeTypeCount; j++) {
              requiredEmployeeTypes.push(teamEmployeeType.employeeType);
            }
          });
        }
      });

      // Create sorted available slots (copy of requiredEmployeeTypes)
      const etSlots: EmployeeTypeDto[] = [...requiredEmployeeTypes]
        .sort((s1, s2) => s1.typeName.localeCompare(s2.typeName));

      // Scheduled employee types
      const userEtsArray: EmployeeTypeDto[][] = scheduledUsersArray
          .map(scheduledUser => scheduledUser.types)
          .filter((types: EmployeeTypeDto[]) => types.length > 0)
          .sort((a, b) => a.length - b.length);

      // Remove from slots that are already scheduled.
      userEtsArray.forEach(userEts => {
        const index = etSlots.findIndex(et => userEts.findIndex(userEt => et.id === userEt.id) > -1);
        if (index > -1) {
          etSlots.splice(index, 1);
        }
      });

      // Could unscheduled user be assigned in available slot
      const couldUnscheduledUserBeAssignedInSlot = unscheduledUser.employeeTypes
          .findIndex(unScheduledEt => etSlots.findIndex(etSlot => unScheduledEt.id === etSlot.id) > -1) > -1;
      
      return nameMatches && couldUnscheduledUserBeAssignedInSlot;
    });

  const populateDropDown = (users: UserProfileDto[], filterString: string) => {
    if (unscheduledUsersState === FormState.FAILED) {
      return <div className="p-12 text-secondary text-center">Failed to load.</div>;
    }

    if (unscheduledUsersState === FormState.IN_PROGRESS || unscheduledUsersState === FormState.FRESH) {
      return <div className="p-12 text-secondary text-center">Loading...</div>;
    }
    const teamViews: TeamView[] = createPopulatedTeamViews(requiredOperationDayTeams, assignedUsers);
    const filteredUsers2 = getFilteredUnscheduledUsers2(users, filter, teamViews);
    console.log(filteredUsers2);

    const filteredUsers = getFilteredUnscheduledUsers(users, group.users, filterString, requiredOperationDayTeams);
    if (unscheduledUsersState === FormState.SUCCESSFUL && filteredUsers.length > 0) {
      return filteredUsers
      .filter(u => isSelfOrContainsAnyRoles(u.id, authUserToken, ["ADMIN", "MASTER"])) 
      .map(u => (
        <div key={u.id} className="searchDropdownItem">
          <div className="dropdownItemInfo">
            <div className="dropdownItemName">{u.firstName} {u.lastName}</div>
            <div className="dropdownItemRole">{u.employeeTypes
              .sort((t1, t2) => t1.typeName.localeCompare(t2.typeName))
              .map(t => t.typeName).join(", ")}
            </div>
          </div>
          <button type="button" className="dropdownItemAddBtn"
            onClick={() => onClickAdd(u)}>Add</button>
        </div>
      ));
    } else {
      return <div className="p-12 text-secondary text-center">No results found</div>;
    }
  };

  // One option per distinct open spot (team instance and employee type) matching one of the user's employee types
  const getTeamSpotOptions = (user: UserProfileDto): TeamSpotOption[] => {
    const teamViews = createPopulatedTeamViews(requiredOperationDayTeams, assignedUsers);
    const options: TeamSpotOption[] = [];
    teamViews.forEach(teamView => {
      teamView.spots
        .filter(s => !s.user && user.employeeTypes.some(et => et.id === s.employeeTypeId))
        .forEach(spot => {
          const key = `${spot.teamId}-${spot.teamInstanceNo}-${spot.employeeTypeId}`;
          if (!options.some(o => o.key === key)) {
            options.push({ key, label: `${teamView.teamName} #${teamView.teamInstanceNo}`, spot });
          }
        });
    });
    return options;
  };

  const onClickAdd = async (user: UserProfileDto) => {
    const options = getTeamSpotOptions(user);
    if (options.length > 1) {
      setTeamModalUser(user);
      setTeamModalOptions(options);
      setTeamModalSelectedKey(options[0].key);
      return;
    }
    await onScheduleUser(companyId, operationDayId, touchNumber(user.id), options[0]?.spot);
  };

  const onTeamModalAssign = async () => {
    const option = teamModalOptions.find(o => o.key === teamModalSelectedKey);
    if (!teamModalUser || !option) {
      return;
    }
    const userProfileId = touchNumber(teamModalUser.id);
    setTeamModalUser(null);
    await onScheduleUser(companyId, operationDayId, userProfileId, option.spot);
  };

  const onScheduleUser = async (companyId: number, operationDayId: number, userProfileId: number, spot?: TeamViewSpot) => {
    const schedule: ScheduleDto = spot
      ? { operationDayId, userProfileId, teamId: spot.teamId, employeeTypeId: spot.employeeTypeId, teamInstanceNo: spot.teamInstanceNo }
      : { operationDayId, userProfileId };
    await clinicApis.scheduleUser(schedule);
    await reloadOpDayDetail(companyId, operationDayId);
    resetDropDown();
    setDropDownOpen(false);
  }

  const onUnscheduleUser = async (companyId: number, operationDayId: number, userProfileId: number) => {
    await clinicApis.unscheduleUser(operationDayId, userProfileId);
    await reloadOpDayDetail(companyId, operationDayId);
    resetDropDown();
    setDropDownOpen(false);
  }

  useEffect(() => {
    resetDropDown();
  }, [operationDayId]);

  return (
    <div className="detailSection">
      <h4 className="detailSectionTitle">{group.groupName}</h4>
      <div className="cardStat">
        <span className="cardStatLabel">Total Assigned</span>
        <span className="cardStatValue" id="detail-providers-count">{group.users.length}</span>
      </div>
      <div className="mt-15 searchWrapper">
        <div className="searchInputContainer">
          <input type="text" id="provider-search" placeholder="Search and add..." className="searchInput"
            ref={inputRef}
            value={filter}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilter(e.target.value)}
          // Because of this Add button does not work. Find another solution.
          // onBlur={() => setDropDownOpen(false)}
          />
          <div id="provider-dropdown" className={`searchDropdown ${dropDownOpen ? "show" : ""}`}>
            {populateDropDown(unscheduledUsers, filter)}
          </div>
        </div>
        <button type="button" className="dropdownToggleBtn"
          data-onclick="toggleAllProviders()"
          onClick={onClickDropDown}
          title="Show all">▼</button>
      </div>
      <div>
        <h5 className="cardStatLabel mt-15 mb-1fullWidth">Assigned</h5>
        <ul className="personList" id="detail-providers-list">
          {group.users.length < 1 && (
            <li className="personItem">
              <span className="personName">No one assigned</span>
            </li>
          )}
          {group.users.length > 0 && group.users.map(u => (
            <li className="personItem" key={u.id}>
              <div className="flex flex-start gap-4 flex-1">
                <span className="personName">{u.firstName} {u.lastName}</span>
                <span className="personRole">
                  {u.types && u.types
                    .sort((t1, t2) => t1.typeName.localeCompare(t2.typeName))
                    .map(t => t.typeName).join(", ")}
                </span>
              </div>
              <Authenticated selfUserProfileId={u.id} shouldHaveAnyRoles={["ADMIN"]}>
                <button type="button" className="personRemoveBtn" title="Remove"
                  onClick={() => onUnscheduleUser(companyId, operationDayId, u.id)}>✕</button>
                </Authenticated>
            </li>
          ))}
        </ul>
      </div>
      <Modal config={{
        title: "Select Team and Spot",
        yesFunction: onTeamModalAssign,
        modalType: ModalType.DEFAULT,
        yesLabel: "Assign",
        noLabel: "Cancel"
      }} show={teamModalUser !== null} setShow={(show) => !show && setTeamModalUser(null)}>
        <div>
          <p className="teamModalMessage">
            <strong>{teamModalUser?.firstName} {teamModalUser?.lastName}</strong> can fill {teamModalOptions.length} different
            open spots on this day, in more than one team or in more than one role of the same team.
            Choose the spot to assign them to.
          </p>
          <div className="teamChoiceList" role="radiogroup" aria-label="Open spots">
            {teamModalOptions.map(o => {
              const selected = teamModalSelectedKey === o.key;
              return (
                <button type="button" key={o.key} role="radio" aria-checked={selected}
                  className={`teamChoice ${selected ? "teamChoiceSelected" : ""}`}
                  onClick={() => setTeamModalSelectedKey(o.key)}>
                  <span className="teamChoiceName">{o.label}</span>
                  <span className="teamChoiceType">Open spot: {o.spot.employeeType.typeName}</span>
                  <span className="teamChoiceCheck" aria-hidden="true">{selected ? "✓" : ""}</span>
                </button>
              );
            })}
          </div>
        </div>
      </Modal>
    </div>
  );
};