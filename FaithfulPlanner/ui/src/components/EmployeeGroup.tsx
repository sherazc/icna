import type React from "react";
import "./EmployeeGroup.css";

import { useParams } from "react-router-dom";
import { ScreenHeader } from "./common/ScreenHeader";
import { useContext, useEffect, useState } from "react";
import { AppContext } from "../store/context";
import {
  defaultEmployeeGroupTypeDto,
  defaultUserProfileDto,
  FormState,
  ModalType,
  type EmployeeGroupTypesDto,
  type EmployeeTypeDto,
  type ErrorDto,
  type UserProfileDto,
  UserProfileActiveFilter
} from "../service/service-types"; import { UnAuthRedirect } from "./auth/UnAuthRedirect";
import { Modal } from "./common/Modal";
import { touchNumber } from "../service/utilities";
import { toScErrorResponses } from "../service/errors-helpers";
import { ErrorForm } from "./common/ErrorForm";
import { Loading } from "./common/Loading";
import { UserProfileForm } from "./common/UserProfileForm";
import { Authenticated } from "./auth/Authenticated";
import { SwitchGroup } from "./common/SwitchGroup";
import { isContainNotContainsRoles } from "../service/authentication-services";

interface Props { }

const ACTIVE_FILTER_OPTIONS: { value: UserProfileActiveFilter, label: string }[] = [
  { value: UserProfileActiveFilter.ACTIVE, label: "Active" },
  { value: UserProfileActiveFilter.INACTIVE, label: "Inactive" },
  { value: UserProfileActiveFilter.ALL, label: "All" }
];

export const EmployeeGroup: React.FC<Props> = () => {
  const { employeeGroupId } = useParams();
  const [{ authUserToken, clinicApis }] = useContext(AppContext);
  const [employeeResult, setEmployeeResult] = useState<{
    companyId: number;
    groupId: string;
    activeFilter: UserProfileActiveFilter;
    refresh: number;
    employees: UserProfileDto[];
    error?: string;
  }>();
  const [employeeGroupTypes, setEmployeeGroupTypes] = useState<EmployeeGroupTypesDto>(defaultEmployeeGroupTypeDto());
  const [groupLoadError, setGroupLoadError] = useState<string>("");

  // Delete Employee Modal
  const [showEmployeeDeleteModal, setShowEmployeeDeleteModal] = useState<boolean>(false);
  const [modalEmployeeDelete, setModalEmployeeDelete] = useState<UserProfileDto>(defaultUserProfileDto());

  // Save Employee Modal Form
  const [modalEmployee, setModalEmployee] = useState<UserProfileDto>(defaultUserProfileDto());
  const [showModalEmployeeModal, setShowModalEmployeeModal] = useState<boolean>(false);

  // Switch Group Modal Form
  const [switchGroupModalEmployee, setSwitchGroupModalEmployee] = useState<UserProfileDto>(defaultUserProfileDto());
  const [showSwitchGroupModal, setShowSwitchGroupModal] = useState<boolean>(false);


  const [searchText, setSearchText] = useState<string>("");
  const [activeFilter, setActiveFilter] = useState<UserProfileActiveFilter>(UserProfileActiveFilter.ACTIVE);
  const [employeeRefresh, setEmployeeRefresh] = useState<number>(0);

  const [modalEmployeeDeleteState, setModalEmployeeDeleteFormState] = useState<FormState>(FormState.FRESH);
  const [modalEmployeeDeleteErrors, setModalEmployeeDeleteErrors] = useState<ErrorDto[]>([]);

  const onNewEmployee = () => {
    setModalEmployee({ ...defaultUserProfileDto(), companyId: authUserToken.companyId });
    setShowModalEmployeeModal(true);
  };

  const onEditModalEmployee = (employee: UserProfileDto) => {
    setModalEmployee(employee);
    setShowModalEmployeeModal(true);
  };

  const onSwitchGroup = (employee: UserProfileDto) => {
    setSwitchGroupModalEmployee(employee);
    setShowSwitchGroupModal(true);
  };

  const onDeleteEmployee = (employee: UserProfileDto) => {
    console.log(`Delete employee ${employee.id}`);
    setModalEmployeeDelete(employee);
    setShowEmployeeDeleteModal(true);
  };

  const handleSaveSuccess = (savedEmployee: UserProfileDto) => {
    console.log(savedEmployee);
    setShowModalEmployeeModal(false);
    setShowSwitchGroupModal(false);
    setModalEmployee(defaultUserProfileDto());
    setSwitchGroupModalEmployee(defaultUserProfileDto());
    setEmployeeRefresh(refresh => refresh + 1);
  };

  const deleteEmployee = async (companyId: number, userProfileId: number) => {
    const submitErrors: ErrorDto[] = [];
    setModalEmployeeDeleteErrors([]);
    try {
      setModalEmployeeDeleteFormState(FormState.IN_PROGRESS);
      await clinicApis.deleteUserProfile(companyId, userProfileId);
      setEmployeeRefresh(refresh => refresh + 1);
      setModalEmployeeDeleteFormState(FormState.SUCCESSFUL);
      setShowEmployeeDeleteModal(false);
    } catch (error) {
      const apiErrors: ErrorDto[] = toScErrorResponses(error);
      submitErrors.push(...apiErrors);
      submitErrors.push({ message: "Failed to delete" });
    }
    setModalEmployeeDeleteErrors(submitErrors);
  }

  useEffect(() => {
    if (employeeGroupId && authUserToken.companyId) {
      let active = true;
      const companyId = authUserToken.companyId;
      clinicApis.getEmployeeGroupTypes(companyId, +employeeGroupId).then(group => {
        if (active) {
          setEmployeeGroupTypes(group);
          setGroupLoadError("");
        }
      }).catch(error => {
        if (active) {
          console.error("Failed to load employee group", error);
          setGroupLoadError("Failed to load employee group.");
        }
      });
      return () => { active = false; };
    }
  }, [employeeGroupId, authUserToken.companyId, clinicApis]);

  useEffect(() => {
    if (!employeeGroupId || !authUserToken.companyId) return;
    let active = true;
    const companyId = authUserToken.companyId;
    clinicApis.getUserProfileEmployeeTypes(companyId, +employeeGroupId, activeFilter).then(response => {
      const isBasicOnlyUser = isContainNotContainsRoles(authUserToken, ["BASIC_USER"], ["ADMIN"]);
      const employees = isBasicOnlyUser
        ? response.filter(employee => employee.id === authUserToken.userProfileId)
        : response;
      if (active) setEmployeeResult({ companyId, groupId: employeeGroupId, activeFilter, refresh: employeeRefresh, employees });
    }).catch(error => {
      if (active) {
        console.error("Failed to load users", error);
        setEmployeeResult({ companyId, groupId: employeeGroupId, activeFilter, refresh: employeeRefresh, employees: [], error: "Failed to load users." });
      }
    });
    return () => { active = false; };
  }, [employeeGroupId, authUserToken, clinicApis, activeFilter, employeeRefresh]);

  const currentEmployeeResult = employeeResult?.companyId === authUserToken.companyId &&
    employeeResult.groupId === employeeGroupId && employeeResult.activeFilter === activeFilter &&
    employeeResult.refresh === employeeRefresh ? employeeResult : undefined;
  const employees = currentEmployeeResult?.employees ?? [];

  const matchesEmployeeSearch = (employee: UserProfileDto, query: string): boolean => {
    const fields = [
      `${employee.firstName ?? ""} ${employee.lastName ?? ""}`,
      employee.employeeTypes.map(et => et.typeName).join(" "),
      employee.email,
      employee.phoneNumber ?? ""
    ];
    return fields.some(field => field.toLowerCase().includes(query));
  };

  const normalizedSearchText = searchText.trim().toLowerCase();
  const filteredEmployees = normalizedSearchText === ""
    ? employees
    : employees.filter(employee => matchesEmployeeSearch(employee, normalizedSearchText));

  const createEmployeeTypes = (employeeTypes: EmployeeTypeDto[]): React.ReactNode => (
    <small className="smallText">{employeeTypes.map(et => et.typeName).join(", ")}</small>
  );

  const createEmployeeRow = (employee: UserProfileDto): React.JSX.Element => (
    <tr key={employee.id} className={employee.active === false ? "employeeInactive" : undefined}>
      <td>{employee.firstName} {employee.lastName}</td>
      <td style={{maxWidth: 250}}>
        {employee.employeeTypes && employee.employeeTypes.length > 0 && createEmployeeTypes(employee.employeeTypes)}
      </td>
      <td>
        {(employee.roles?.includes("ADMIN") || employee.roles?.includes("MASTER"))
          && <><span className="adminShield" role="img" aria-label="Administrator" title="Administrator" />{" "}</>}
        {employee.email}
      </td>
      <td>{employee.phoneNumber}</td>
      <Authenticated shouldHaveRoles={["ADMIN"]}>
        <td>
          <button className="actionBtn actionBtnEdit" onClick={() => onEditModalEmployee(employee)}>Edit</button>
          <button className="actionBtn actionBtnEdit" onClick={() => onSwitchGroup(employee)}>Switch Group</button>
          <button className="actionBtn actionBtnDelete" onClick={() => onDeleteEmployee(employee)}>Delete</button>
        </td>
      </Authenticated>
    </tr>
  );

  return (
    <div>
      <UnAuthRedirect />
      <ScreenHeader screenName={employeeGroupTypes.groupName}>
        <Authenticated shouldHaveRoles={["ADMIN"]}>
          <button className="btn btnPrimary" onClick={onNewEmployee}>+ New {employeeGroupTypes.groupName}</button>
        </Authenticated>
      </ScreenHeader>
      <div className="mb-15 searchWrapper">
        <div className="searchInputContainer">
          <input
            type="text"
            placeholder={`Search ${employeeGroupTypes.groupName} by name, type, email, or phone...`}
            className="searchInput"
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
          />
        </div>
      </div>
      <div className="activeFilterRow">
        <div className="radioGroup" role="radiogroup" aria-label="Active filter">
          {ACTIVE_FILTER_OPTIONS.map(option => (
            <label className="radioLabel" key={option.value}>
              <input type="radio" name="activeFilter" value={option.value}
                checked={activeFilter === option.value}
                onChange={() => setActiveFilter(option.value)} />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
        {currentEmployeeResult && !currentEmployeeResult.error && (
          <span className="employeeTotal">
            Total: {normalizedSearchText === "" ? employees.length : `${filteredEmployees.length} of ${employees.length}`}
          </span>
        )}
      </div>
      <div className="tableContainer tableFitContent">

        {groupLoadError && <div className="errorMessage" role="alert">{groupLoadError}</div>}
        {!currentEmployeeResult && <div className="padding-20">Loading users...</div>}
        {currentEmployeeResult?.error && <div className="errorMessage" role="alert">{currentEmployeeResult.error}</div>}
        {currentEmployeeResult && !currentEmployeeResult.error && employees.length < 1 && (
          <div className="padding-20">
            No {employeeGroupTypes.groupName} found. Click <a href="#" onClick={onNewEmployee}>New {employeeGroupTypes.groupName}</a>.
          </div>
        )}
        {employees.length > 0 && filteredEmployees.length < 1 && (
          <div className="padding-20">
            No {employeeGroupTypes.groupName} match "{searchText.trim()}".
          </div>
        )}
        {filteredEmployees.length > 0 && (
        <div className="tableScroll">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Email</th>
                <th>Phone</th>
                <Authenticated shouldHaveRoles={["ADMIN"]}>
                  <th>Actions</th>
                </Authenticated>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map(employee => createEmployeeRow(employee))}
            </tbody>
          </table>
        </div>
      )}

      </div>
      <Modal config={{
        title: `Delete ${employeeGroupTypes.groupName}`,
        yesFunction: () => deleteEmployee(authUserToken.companyId, touchNumber(modalEmployeeDelete.id)),
        modalType: ModalType.WARNING,
        yesLabel: "Delete",
        noLabel: "Cancel"
      }} show={showEmployeeDeleteModal} setShow={setShowEmployeeDeleteModal}>
        <>
          <ErrorForm formState={modalEmployeeDeleteState} errors={modalEmployeeDeleteErrors} />
          <Loading formState={modalEmployeeDeleteState} />
          <div>Delete {modalEmployeeDelete.firstName} {modalEmployeeDelete.lastName}. </div>
          <div><strong>Warning:</strong> This will also delete all of this user's schedules.</div>
        </>
      </Modal>

      <Modal config={{
        title: modalEmployee.id ? `Edit ${employeeGroupTypes.groupName}` : `New ${employeeGroupTypes.groupName}`,
        modalType: ModalType.DEFAULT
      }} show={showModalEmployeeModal} setShow={setShowModalEmployeeModal}>
        <UserProfileForm
          initialUserProfile={modalEmployee}
          employeeGroupTypes={employeeGroupTypes}
          showPasswordFields={!modalEmployee.id}
          onSaveSuccess={handleSaveSuccess}
          onCancel={() => setShowModalEmployeeModal(false)}
        />
      </Modal>

      <Modal config={{
        title: "Switch Group",
        modalType: ModalType.DEFAULT
      }} show={showSwitchGroupModal} setShow={setShowSwitchGroupModal}>
        <SwitchGroup
          initialUserProfile={switchGroupModalEmployee}
          onSaveSuccess={handleSaveSuccess}
          onCancel={() => setShowSwitchGroupModal(false)}
        />
      </Modal>
    </div>
  );
}
