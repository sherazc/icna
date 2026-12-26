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
  const userId = userProfile.id;
  const isAdmin = isContainsAnyRoles(authUserToken, ["ADMIN"]);
  const canEditAdmin = isAdmin &&
    userId !== undefined && userId > 0 && userId !== authUserToken.userProfileId;
  const rolesAvailable = Array.isArray(userProfile.roles);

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
    if (canEditAdmin && !rolesAvailable) {
      setFormErrors([{ message: "Administrator access is unavailable for this user." }]);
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
            canEditAdmin && userProfile.roles?.includes("ADMIN") === true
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
      <div className="activeStatusGroup">
        <label className="checkboxLabel">
          <input
            type="checkbox"
            checked={userProfile.active}
            disabled={!isAdmin || (userId !== undefined && userId === authUserToken.userProfileId)}
            aria-describedby="activeStatusHelp"
            onChange={e => setUserProfile(previous => ({ ...previous, active: e.target.checked }))}
          />
          <span>Active</span>
        </label>
        <small id="activeStatusHelp" className="smallText">
          Inactive users cannot log in or participate in events.
        </small>
      </div>
      {canEditAdmin && (
        <div className="adminAccessGroup">
          <label className="checkboxLabel">
            <input
              type="checkbox"
              checked={userProfile.roles?.includes("ADMIN") === true}
              disabled={!rolesAvailable}
              aria-describedby="adminAccessHelp"
              onChange={e => {
                const checked = e.target.checked;
                setUserProfile(previous => {
                  if (!Array.isArray(previous.roles)) return previous;
                  const roles = previous.roles.filter(role => role !== "ADMIN");
                  if (checked) roles.push("ADMIN");
                  return { ...previous, roles };
                });
              }}
            />
            <span>Administrator</span>
          </label>
          <small id="adminAccessHelp" className="smallText">
            Administrators can manage users, settings, and events.
          </small>
          {!rolesAvailable && <div className="errorMessage" role="alert">Administrator access is unavailable for this user.</div>}
        </div>
      )}
      {employeeGroupTypes && userProfile.employeeTypes && (
        <fieldset className="employeeTypeGroup" aria-describedby="employeeTypeHelp">
          <legend>Type</legend>
          <small id="employeeTypeHelp" className="smallText">
            Selected types indicate the duties this user can perform.
          </small>
          {buildColumns(employeeGroupTypes, userProfile.employeeTypes)}
        </fieldset>
      )}

      <div className="formActions">
        <button type="submit" className="btn btnPrimary" disabled={canEditAdmin && !rolesAvailable}>Save</button>
        {onCancel && <button type="button" className="btn btnSecondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
};
