import type {
  EmployeeTypeDto,
  OpDayDetailUserProfileDto,
  OperationDayTeamDto,
  UserProfileDto
} from "./service-types";
import { touchString } from "./utilities";

export const getFilteredUnscheduledUsers = (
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
          for (let j = 0; j < teamEmployeeType.requiredEmployeeTypeCount; j++) {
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
