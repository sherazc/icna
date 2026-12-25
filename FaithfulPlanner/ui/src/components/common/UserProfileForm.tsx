import "./UserProfileForm.css";
import type React from "react";
import { useState, useEffect, useContext } from "react";
import { AppContext } from "../../store/context";
import { ErrorField } from "./ErrorField";
import { ErrorForm } from "./ErrorForm";
import { Loading } from "./Loading";
import {
  FormState,
  type EmployeeGroupTypesDto,
  type EmployeeTypeDto,
  type ErrorDto,
  type UserProfileDto
} from "../../service/service-types";
import { touchNumber } from "../../service/utilities";
import { toScErrorResponses, validateSaveEmployeeForm } from "../../service/errors-helpers";
import { useParams } from "react-router-dom";
import { isContainsAnyRoles } from "../../service/authentication-services";

interface Props {
  initialUserProfile: UserProfileDto;
  employeeGroupTypes?: EmployeeGroupTypesDto;
  showPasswordFields?: boolean;
  onSaveSuccess?: (savedEmployee: UserProfileDto) => void;
  onSaveError?: (errors: ErrorDto[]) => void;
  onCancel?: () => void;
}

export const UserProfileForm: React.FC<Props> = ({
  initialUserProfile,
  employeeGroupTypes,
  showPasswordFields = false,
  onSaveSuccess,
  onSaveError,
  onCancel,
}) => {
  const { employeeGroupId } = useParams<{ employeeGroupId?: string }>();
  const [{ authUserToken, clinicApis }] = useContext(AppContext);
  const [userProfile, setUserProfile] = useState<UserProfileDto>(initialUserProfile);
  const [formState, setFormState] = useState<FormState>(FormState.FRESH);
  const [formErrors, setFormErrors] = useState<ErrorDto[]>([]);
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [adminRole, setAdminRole] = useState<{
    userId: number;
    companyId: number;
    groupId: number;
    makeAdmin?: boolean;
    error?: string;
  }>();

  const userId = userProfile.id;
  const companyId = userProfile.companyId;
  const groupId = userProfile.employeeGroupId;
  const canEditAdmin = isContainsAnyRoles(authUserToken, ["ADMIN"]) &&
    userId !== undefined && userId > 0 && userId !== authUserToken.userProfileId;
  const currentAdminRole = adminRole && adminRole.userId === userId &&
    adminRole.companyId === companyId && adminRole.groupId === groupId
    ? adminRole : undefined;

  useEffect(() => {
    if (!canEditAdmin || userId === undefined || companyId === undefined || groupId === undefined) return;
    let active = true;
    clinicApis.getUserProfileEmployeeTypes(companyId, groupId).then(profiles => {
      const profile = profiles.find(p => p.id === userId);
      if (!profile || !Array.isArray(profile.roles)) {
        throw new Error("User roles were not returned.");
      }
      if (active) setAdminRole({ userId, companyId, groupId, makeAdmin: profile.roles.includes("ADMIN") });
    }).catch(error => {
      if (active) {
        console.error("Failed to load user roles", error);
        setAdminRole({ userId, companyId, groupId, error: "Unable to load administrator access. Close and reopen the form to retry." });
      }
    });
    return () => { active = false; };
  }, [canEditAdmin, clinicApis, companyId, groupId, userId]);

  useEffect(() => {
    setUserProfile(initialUserProfile);
  }, [initialUserProfile]);

  const onChangeText = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = event.target;
    setUserProfile(prevData => ({ ...prevData, [id]: value }));
  };

  const onEmployeeTypeChange = (employeeType: EmployeeTypeDto, isChecked: boolean) => {
    setUserProfile(prevData => {
      const currentTypes = [...prevData.employeeTypes];
      if (isChecked) {
        // Add type if not already present
        if (!currentTypes.some(t => t.id === employeeType.id)) {
          currentTypes.push(employeeType);
        }
      } else {
        // Remove type if unchecked
        return {
          ...prevData,
          employeeTypes: currentTypes.filter(t => t.id !== employeeType.id)
        };
      }
      return { ...prevData, employeeTypes: currentTypes };
    });
  };

  const handleSave = async () => {
    if (!clinicApis || !authUserToken) {
      console.error("Missing required API or auth context");
      return;
    }
    if (canEditAdmin && currentAdminRole?.makeAdmin === undefined) {
      setFormErrors([{ message: "Administrator access must be loaded before saving." }]);
      setFormState(FormState.FAILED);
      return;
    }

    const submitErrors: ErrorDto[] = [];
    setFormErrors([]);

    try {
      setFormState(FormState.IN_PROGRESS);
      const saveEmployeeForm: UserProfileDto = {
        ...userProfile,
      };

      // Set group from the URL if new user do not have group ID
      if (!saveEmployeeForm.employeeGroupId && employeeGroupId) {
        saveEmployeeForm.employeeGroupId = touchNumber(employeeGroupId);
      }

      submitErrors.push(...validateSaveEmployeeForm(saveEmployeeForm, confirmPassword));

      if (submitErrors.length < 1) {
        try {
          const savedEmployee = await clinicApis.saveUserProfileEmployeeTypes(
            touchNumber(saveEmployeeForm.companyId),
            saveEmployeeForm,
            canEditAdmin ? currentAdminRole?.makeAdmin === true : false
          );
          console.log(savedEmployee);
          setFormState(FormState.SUCCESSFUL);
          setFormErrors([]);
          setConfirmPassword("");
          onSaveSuccess?.(savedEmployee);
        } catch (error) {
          const apiErrors: ErrorDto[] = toScErrorResponses(error);
          submitErrors.push(...apiErrors);
          submitErrors.push({ message: "Failed to save" });
          setFormState(FormState.FAILED);
          setFormErrors(submitErrors);
          onSaveError?.(submitErrors);
        }
      } else {
        setFormState(FormState.FAILED);
        setFormErrors(submitErrors);
        onSaveError?.(submitErrors);
      }
    } catch (error) {
      const apiErrors: ErrorDto[] = toScErrorResponses(error);
      submitErrors.push(...apiErrors);
      setFormState(FormState.FAILED);
      setFormErrors(submitErrors);
      onSaveError?.(submitErrors);
    }
  };



  const buildColumn = (types: EmployeeTypeDto[], selectedTypes: EmployeeTypeDto[]) => {

    const canModifyEmployeeTypes = !isContainsAnyRoles(authUserToken, ["ADMIN", "MASTER"]);
    console.log(canModifyEmployeeTypes)
    return (
      types.map(t => {
        const isSelected = selectedTypes.some(st => st.id === t.id);
        return (
          <div key={t.id} className="columnItem">
            <label className="checkboxLabel">
              <input
                disabled={canModifyEmployeeTypes}
                type="checkbox"
                id={`type-${t.id}`}
                checked={isSelected}
                onChange={(e) => onEmployeeTypeChange?.(t, e.target.checked)}
              />
              <span>{t.typeName}</span>
            </label>
          </div>
        );
      })
    )
  };

  const buildColumns = (groupTypes: EmployeeGroupTypesDto, selectedTypes: EmployeeTypeDto[]) => {
    const middle = groupTypes.employeeTypes.length / 2;
    const column1 = groupTypes.employeeTypes.slice(0, middle);
    const column2 = groupTypes.employeeTypes.slice(middle);

    return (
      <div className="columnsContainer">
        <div className="column">{buildColumn(column1, selectedTypes)}</div>
        <div className="column">{buildColumn(column2, selectedTypes)}</div>
      </div>
    );
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
      <ErrorForm formState={formState} errors={formErrors} />
      <Loading formState={formState} />

      <div className="formGroup">
        <label htmlFor="email">Email</label>
        <input id="email" type="email" onChange={onChangeText}
          value={userProfile.email ?? ""} />
        <ErrorField errors={formErrors} fieldName="email" />
      </div>

      {/* Password */}
      {showPasswordFields && <>
        <div className="formGroup">
          <label htmlFor="userPassword">Password</label>
          <input id="userPassword" type="password" onChange={onChangeText}
            value={userProfile.userPassword ?? ""} />
          <ErrorField errors={formErrors} fieldName="userPassword" />
        </div>
        <div className="formGroup">
          <label htmlFor="confirmPassword">Confirm Password</label>
          <input id="confirmPassword" type="password" onChange={(event) => setConfirmPassword(event.target.value)}
            value={confirmPassword ?? ""} />
          <ErrorField errors={formErrors} fieldName="confirmPassword" />
        </div>
      </>}

      <div className="formGroup">
        <label htmlFor="firstName">First Name</label>
        <input id="firstName" type="text" onChange={onChangeText}
          value={userProfile.firstName ?? ""} />
        <ErrorField errors={formErrors} fieldName="firstName" />
      </div>
      <div className="formGroup">
        <label htmlFor="lastName">Last Name</label>
        <input id="lastName" type="text" onChange={onChangeText}
          value={userProfile.lastName ?? ""} />
        <ErrorField errors={formErrors} fieldName="lastName" />
      </div>
      <div className="formGroup">
        <label htmlFor="phoneNumber">Phone Number</label>
        <input id="phoneNumber" type="text" onChange={onChangeText}
          value={userProfile.phoneNumber ?? ""} />
        <ErrorField errors={formErrors} fieldName="phoneNumber" />
      </div>
      {canEditAdmin && (
        <div className="adminAccessGroup">
          <label className="checkboxLabel">
            <input
              type="checkbox"
              checked={currentAdminRole?.makeAdmin === true}
              disabled={currentAdminRole?.makeAdmin === undefined}
              aria-describedby="adminAccessHelp"
              onChange={e => {
                if (currentAdminRole) {
                  setAdminRole({ ...currentAdminRole, makeAdmin: e.target.checked });
                }
              }}
            />
            <span>Administrator</span>
          </label>
          <small id="adminAccessHelp" className="smallText">
            Administrators can manage users, settings, and events.
          </small>
          {companyId === undefined && <div className="errorMessage" role="alert">Unable to load administrator access: organization is missing.</div>}
          {companyId !== undefined && groupId === undefined && <div className="errorMessage" role="alert">Unable to load administrator access: employee group is missing.</div>}
          {currentAdminRole?.error && <div className="errorMessage" role="alert">{currentAdminRole.error}</div>}
          {companyId !== undefined && groupId !== undefined && !currentAdminRole && <small className="smallText">Loading administrator access...</small>}
        </div>
      )}
      {employeeGroupTypes && userProfile.employeeTypes && buildColumns(employeeGroupTypes, userProfile.employeeTypes)}

      <div className="formActions">
        <button type="submit" className="btn btnPrimary" disabled={canEditAdmin && currentAdminRole?.makeAdmin === undefined}>Save</button>
        {onCancel && <button type="button" className="btn btnSecondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
};
