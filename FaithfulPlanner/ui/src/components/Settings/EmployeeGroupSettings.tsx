import { lazy, Suspense, useContext, useEffect, useState } from "react";
import { EmojiStyle, type EmojiClickData } from "emoji-picker-react";
import { defaultEmployeeGroupTypeDto, FormState, ModalType, type EmployeeGroupTypesDto, type EmployeeTypeDto, type ErrorDto, type ModalConfig } from "../../service/service-types";
import { AppContext } from "../../store/context";
import "./EmployeeGroupSettings.css";
import { Modal } from "../common/Modal";
import { touchNumber } from "../../service/utilities";
import { toScErrorResponses, validateEmployeeGroupsForm } from "../../service/errors-helpers";
import { ErrorForm } from "../common/ErrorForm";
import { Loading } from "../common/Loading";
import { ActionNameEmployeeGroup } from "../../store/employeeGroupsReducer";

const EmojiPicker = lazy(() => import("emoji-picker-react"));

interface Props { }

let tempId = -1;
export const EmployeeGroupSettings: React.FC<Props> = () => {

  const [{ authUserToken, clinicApis }, dispatch] = useContext(AppContext);
  const [groups, setGroups] = useState<EmployeeGroupTypesDto[]>([]);
  const [modalShow, setModalShow] = useState<boolean>(false);
  const [modalConfig, setModalConfig] = useState<ModalConfig>({});
  const [modalMessage, setModalMessage] = useState<string>("");
  const [formState, setFormState] = useState<FormState>(FormState.FRESH);
  const [errors, setErrors] = useState<ErrorDto[]>([]);
  const [emojiPickerGroupId, setEmojiPickerGroupId] = useState<number | null>(null);

  const loadData = async () => {
    const groupsResponse = await clinicApis.getEmployeeGroupsTypes(authUserToken.companyId)
    setGroups(groupsResponse);
  };

  useEffect(() => {
    loadData();
  }, [authUserToken]);

  const onAddGroup = () => {
    const groupNew = defaultEmployeeGroupTypeDto();
    groupNew.id = tempId--;
    const allGroups = [...groups];
    allGroups.push(groupNew);
    setGroups(allGroups);
  };

  const onAddType = (groupId: number) => {
    const groupsNew = [...groups];
    const index = groupsNew.findIndex((g) => g.id === groupId);
    groupsNew[index].employeeTypes.push({ id: tempId--, typeName: "" });
    setGroups(groupsNew);
  };

  const onDeleteGroup = async (companyId: number, groupId: number) => {
    if (groupId < 0) {
      deleteGroup(groupId);
    } else {
      const hasEmployees: boolean = await clinicApis.hasUsersInGroup(companyId, groupId);

      if (hasEmployees) {
        setModalConfig({
          title: "Delete group",
          modalType: ModalType.ERROR,
          yesLabel: "Ok",
          yesFunction: () => setModalShow(false)
        });
        setModalMessage("Can not delete group. There are employees in this group.");
        setModalShow(true);
      } else {
        deleteGroup(groupId);
      }
    }
  };

  const deleteGroup = (groupId: number) => {
    const filteredGroups = groups.filter(a => a.id !== groupId);
    setGroups(filteredGroups);
  };


  const onDeleteType = async (groupId: number, typeId: number) => {
    if (typeId < 0) {
      deleteType(groupId, typeId);
    } else {
      setModalConfig({
        title: "Delete type",
        modalType: ModalType.WARNING,
        yesLabel: "Ok",
        yesFunction: () => {
          deleteType(groupId, typeId);
          setModalShow(false);
        },
        noLabel: "Cancel"
      });
      setModalMessage("Employee type label will be removed from the employees that it is attached to.");
      setModalShow(true);
    }
  };

  const deleteType = (groupId: number, typeId: number) => {
    const groupsNew = [...groups];
    const index = groupsNew.findIndex((g) => g.id === groupId);
    groupsNew[index].employeeTypes = groupsNew[index].employeeTypes.filter(t => t.id !== typeId);
    setGroups(groupsNew);
  };

  const onChangeGroupName = (event: React.ChangeEvent<HTMLInputElement>, groupId: number) => {
    const groupsNew = [...groups];
    const index = groupsNew.findIndex((g) => g.id === groupId);
    groupsNew[index].groupName = event.target.value;
    setGroups(groupsNew);
  };

  const onChangeEmoji = (emojiData: EmojiClickData, groupId: number) => {
    const groupsNew = [...groups];
    const index = groupsNew.findIndex((g) => g.id === groupId);
    groupsNew[index].emoji = emojiData.emoji;
    setGroups(groupsNew);
    setEmojiPickerGroupId(null);
  };

  const onClearEmoji = (groupId: number) => {
    const groupsNew = [...groups];
    const index = groupsNew.findIndex((g) => g.id === groupId);
    groupsNew[index].emoji = null;
    setGroups(groupsNew);
    setEmojiPickerGroupId(null);
  };

  const onChangeSortPriority = (event: React.ChangeEvent<HTMLInputElement>, groupId: number) => {
    const groupsNew = [...groups];
    const index = groupsNew.findIndex((g) => g.id === groupId);
    const sortPriority = parseInt(event.target.value, 10);
    groupsNew[index].sortPriority = Number.isNaN(sortPriority) ? 0 : sortPriority;
    setGroups(groupsNew);
  };

  const onChangeEnableEmailNotification = (event: React.ChangeEvent<HTMLInputElement>, groupId: number) => {
    const groupsNew = [...groups];
    const index = groupsNew.findIndex((g) => g.id === groupId);
    groupsNew[index].enableEmailNotification = event.target.checked;
    setGroups(groupsNew);
  };

  const onChangeTypeName = (event: React.ChangeEvent<HTMLInputElement>, groupId: number, typeId: number) => {
    const groupsNew = [...groups];
    const indexGroup = groupsNew.findIndex((g) => g.id === groupId);
    const indexType = groupsNew[indexGroup].employeeTypes.findIndex((t) => t.id === typeId);
    groupsNew[indexGroup].employeeTypes[indexType].typeName = event.target.value;
    setGroups(groupsNew);
  };

  const onSave = async () => {
    setFormState(FormState.IN_PROGRESS);
    const submitErrors: ErrorDto[] = [];
    submitErrors.push(...validateEmployeeGroupsForm(groups));
    if (submitErrors.length < 1) {
      try {
        const savedGroups = await clinicApis.saveEmployeeGroupsTypes(authUserToken.companyId, groups);
        setGroups(savedGroups);
        dispatch({
          type: ActionNameEmployeeGroup.setEmployeeGroups,
          payload: savedGroups
        })
        setFormState(FormState.SUCCESSFUL);
      } catch (error) {
        const apiErrors: ErrorDto[] = toScErrorResponses(error);
        submitErrors.push(...apiErrors);
        submitErrors.push({ message: "Failed to register" });
        setFormState(FormState.FAILED);
      }
    } else {
      setFormState(FormState.FAILED);
    }
    setErrors(submitErrors);
  }

  const createGroupCard = (group: EmployeeGroupTypesDto) => (
    <div key={group.id} className="group-card">
      <div className="group-header">
        <div className="group-title">
          <div className="group-emoji">
            <button type="button" className="btn btn-icon group-emoji-button" title="Choose emoji"
              onClick={() => setEmojiPickerGroupId(emojiPickerGroupId === group.id ? null : touchNumber(group.id))}>
              {group.emoji || "+"}
            </button>
            {emojiPickerGroupId === group.id && (
              <div className="group-emoji-picker">
                <Suspense fallback={<div>Loading...</div>}>
                  <EmojiPicker
                    emojiStyle={EmojiStyle.NATIVE}
                    onEmojiClick={(emojiData) => onChangeEmoji(emojiData, touchNumber(group.id))} />
                </Suspense>
                {group.emoji && (
                  <button type="button" className="btn btn-secondary btn-sm"
                    onClick={() => onClearEmoji(touchNumber(group.id))}>Remove emoji</button>
                )}
              </div>
            )}
          </div>
          <input
            type="text"
            defaultValue={group.groupName}
            className={group.groupName ? "group-name-input" : "group-name-input input-empty"}
            placeholder="Group name"
            onChange={(e) => onChangeGroupName(e, touchNumber(group.id))}
          />
        </div>
        <div className="group-actions">
          <button className="btn btn-icon btn-edit" title="Edit group">✎</button>
          <button className="btn btn-icon btn-delete" title="Delete group"
            onClick={() => onDeleteGroup(authUserToken.companyId, touchNumber(group.id))}>🗑</button>
        </div>
      </div>
      <label className="checkboxLabel">
        <input
          type="checkbox"
          checked={group.enableEmailNotification}
          onChange={(e) => onChangeEnableEmailNotification(e, touchNumber(group.id))}
        />
        <span>Enable email notification</span>
      </label>
      <div className="formGroup">
        <label htmlFor={`sortPriority-${group.id}`}>Sort priority</label>
        <input
          id={`sortPriority-${group.id}`}
          type="number"
          step={1}
          defaultValue={group.sortPriority}
          onChange={(e) => onChangeSortPriority(e, touchNumber(group.id))}
        />
        <small className="formHelpText">
          Higher numbers are listed first. Groups with the same number are sorted by name.
        </small>
      </div>
      <div className="employee-types-section">
        <div className="section-label">Employee Types</div>
        {group.employeeTypes && group.employeeTypes.length > 0 ? (
          <div className="employee-types-list">
            {group.employeeTypes.map(employeeType => createEmployeeTypeField(touchNumber(group.id), employeeType))}
          </div>
        ) : (
          <div className="empty-state">No employee types added</div>
        )}
        <button className="btn btn-secondary btn-sm btn-add-type"
          onClick={() => onAddType(touchNumber(group.id))}>+ Add Type</button>
      </div>
    </div>
  );

  const createEmployeeTypeField = (groupId: number, employeeType: EmployeeTypeDto) => (
    <div key={employeeType.id}
      className={employeeType.typeName ? "employee-type-item" : "employee-type-item input-empty"}>
      <input
        type="text"
        defaultValue={employeeType.typeName}
        className="employee-type-input"
        placeholder="Employee type name"
        onChange={e => onChangeTypeName(e, groupId, touchNumber(employeeType.id))} />
      <button className="btn btn-icon btn-remove" title="Remove type"
        onClick={() => onDeleteType(groupId, touchNumber(employeeType.id))}>×</button>
    </div>
  );

  return (
    <>
      <div className="card employee-group-settings">
        <div className="settings-header">
          <h2>Employee Groups</h2>
          <button className="btn btnPrimary btn-sm" onClick={onAddGroup}>+ Add Group</button>
        </div>
        <ErrorForm formState={formState} errors={errors} />
        <Loading formState={formState} />
        <div className="groups-container">
          {groups && groups.length > 0 ? (
            groups.map(group => createGroupCard(group))
          ) : (
            <div className="empty-state-container">
              <p>No employee groups created yet</p>
              <button className="btn btnPrimary" onClick={onAddGroup}>Create First Group</button>
            </div>
          )}
        </div>
        <Loading formState={formState}/>
        <div className="settings-footer">
          <button className="btn btnPrimary btn-lg" onClick={() => onSave()}>Save Employee Groups</button>
        </div>
      </div>

      <Modal setShow={setModalShow} show={modalShow} config={modalConfig}>
        {modalMessage}
      </Modal>
    </>
  );
}