import type { clinicApis } from "./api/ApiClinic";
import { touchString } from "./utilities";

export type CompanyDto = {
    id?: number,
    companyName: string,
    active?: boolean,
    slugName: string,
};

export const defaultCompanyDto = (): CompanyDto => ({
    companyName: "",
    slugName: "",
});

export enum UiTheme {
    LIGHT_BLUE = 10,
    LIGHT_GREEN = 20,
    LIGHT_ORANGE = 30,
    LIGHT_PURPLE = 40,
    LIGHT_RED = 50,
    DARK = 60,
    DARK_AMBER = 70,
    DARK_GRAY = 80,
    DARK_GREEN = 90,
    DARK_SLATE = 100,
    DARK_TEAL = 110,
};

export type UiThemeConfig = {
    label: string;
    file: string;
};

export type LoginRequest = {
    companyId: string,
    email: string,
    userPassword?: string
};

export const defaultLoginRequest = (companyId?: string | undefined): LoginRequest => ({
    email: "",
    companyId: touchString(companyId),
    userPassword: ""
});

export type AuthUserTokenDto = {
    userProfileId: number;
    companyId: number;
    companyName: string,
    subject: string;
    issuedAtUtc: string;
    expiresAtUtc: string;
    roles: AuthRole[];
    token: string;
    refreshToken: string;
};

export type AuthRole = 'BASIC_USER' // Users who register for the event
    | 'ADMIN' // Users who work on the registration desk
    | 'MASTER' // Users who Manage Event
    ;

export const defaultAuthUserTokenDto = (): AuthUserTokenDto => ({
    userProfileId: 0,
    companyId: 0,
    companyName: "",
    subject: "",
    issuedAtUtc: "",
    expiresAtUtc: "",
    roles: [],
    token: "",
    refreshToken: ""
});

export type ClinicApisType = ReturnType<typeof clinicApis>;

export type RegistrationDto = {
    company: CompanyDto,
    userProfile: UserProfileDto
};

export const defaultRegistrationDto = (): RegistrationDto => ({
    company: defaultCompanyDto(),
    userProfile: defaultUserProfileDto()
});


export type UserProfileDto = {
    id?: number,
    email: string,
    userPassword?: string,
    companyId?: number
    firstName?: string,
    lastName?: string,
    phoneNumber?: string,
    employeeGroupId?: number,
    employeeTypes: EmployeeTypeDto[],
    roles?: string[],
    active: boolean
};

export const defaultUserProfileDto = (): UserProfileDto => ({
    email: "", employeeTypes: [], 
    active: true
});

export type ErrorDto = {
    field?: string;
    message?: string;
};

export type FormPassword = {
    passwordField: string;
    passwordConfirm: string;
};

export enum FormState {
    FRESH, IN_PROGRESS, SUCCESSFUL, FAILED
};

/** Values match the API's UserProfileActiveFilter enum. */
export enum UserProfileActiveFilter {
    ALL = "ALL",
    INACTIVE = "INACTIVE",
    ACTIVE = "ACTIVE"
};

export type EmployeeGroupDto = {
    id?: number;
    groupName: string;
    enableEmailNotification: boolean;
    emoji?: string | null;
    sortPriority: number;
}
export const defaultEmployeeGroupDto = (): EmployeeGroupDto => ({ id: 0, groupName: "", enableEmailNotification: true, sortPriority: 0 })


/**
 * EmployeeGroupTypeDto extends EmployeeGroupDto.
 * 
 * This syntax '&' is called "TypeScript's intersection type"
 * 
 */
export type EmployeeGroupTypesDto = EmployeeGroupDto & {
    employeeTypes: EmployeeTypeDto[];
}
export const defaultEmployeeGroupTypeDto = (): EmployeeGroupTypesDto => ({ id: 0, groupName: "", enableEmailNotification: true, sortPriority: 0, employeeTypes: [] })

export type EmployeeTypeDto = {
    id?: number;
    typeName: string;
}

export const defaultEmployeeTypeDto = (): EmployeeTypeDto => ({
    id: 0,
    typeName: ""
});

export enum ModalType { DEFAULT, INFORMATION, WARNING, ERROR };

export type ModalConfig = {
    title?: string,
    yesFunction?: () => void,
    yesLabel?: string
    noFunction?: () => void,
    noLabel?: string
    closeFunction?: () => void,
    width?: string,
    maxWidth?: string,
    modalType?: ModalType
};

export type OperationDayDto = {
    id?: number;
    companyId?: number,
    serviceDateString?: string,
    notes?: string,
    serviceHours: number,
    active: boolean,
    requiredOperationDayTeams: OperationDayTeamDto[];
};

export const defaultOperationDayDto = (): OperationDayDto => ({
    serviceDateString: "",
    notes: "",
    serviceHours: 0,
    active: true,
    requiredOperationDayTeams: []
});

export type OpDayDetailDto = OperationDayDto & {
    serviceDateFormatted: string,
    serviceDateDayOfWeek: string,
    groups: OpDayDetailEmployeeGroupDto[],
};

export const defaultOpDayDetailDto = (): OpDayDetailDto => ({
    id: 0,
    companyId: 0,
    notes: "",
    serviceHours: 0,
    active: true,
    serviceDateString: "",
    serviceDateFormatted: "",
    serviceDateDayOfWeek: "",
    groups: [],
    // requiredEmployeeTypes: [],
    requiredOperationDayTeams: []
});

export type OpDayDetailEmployeeGroupDto = {
    id: number,
    groupName: string,
    emoji?: string | null,
    sortPriority: number,
    users: OpDayDetailUserProfileDto[],
};

export const defaultOpDayDetailEmployeeGroupDto = (): OpDayDetailEmployeeGroupDto => ({
    id: 0,
    groupName: "",
    sortPriority: 0,
    users: []
});

export type OpDayDetailUserProfileDto = {
    id: number,
    email: string,
    firstName: string,
    lastName: string,
    phoneNumber: string,
    types: EmployeeTypeDto[],
    assignment?: ScheduleDto
};

export const defaultOpDayDetailUserProfileDto = (): OpDayDetailUserProfileDto => ({
    id: 0,
    email: "",
    firstName: "",
    lastName: "",
    phoneNumber: "",
    types: [],
});

export type ScheduleDto = {
    id?: number,
    operationDayId: number,
    userProfileId: number,
    teamId?: number | null,
    employeeTypeId?: number | null,
    teamInstanceNo?: number | null
};

export const defaultScheduleDto = (): ScheduleDto => ({
    operationDayId: 0,
    userProfileId: 0
});

export type PasswordUpdateDto = {
    userProfileId: number;
    currentPassword?: string;
    newPassword: string;
};

export const defaultPasswordUpdateDto = (): PasswordUpdateDto => ({
    userProfileId: 0,
    currentPassword: "",
    newPassword: ""
});

export type TeamEmployeeTypeDto = {
    id?: number;
    employeeType: EmployeeTypeDto;
    requiredEmployeeTypeCount: number;
};

export const defaultTeamEmployeeTypeDto = (): TeamEmployeeTypeDto => ({requiredEmployeeTypeCount: 1, employeeType: {typeName: ""}});

export type TeamDto = {
    id?: number;
    teamName: string;
    teamEmployeeTypes: TeamEmployeeTypeDto[];
};

export const defaultTeamDto = ():TeamDto => ({
    teamEmployeeTypes:[],
    teamName: ""
});

export type OperationDayTeamDto = {
    id?: number;
    team: TeamDto;
    requiredTeamCount: number;
};

export type Pair = {
    key: string;
    value: string;
};

/** One team instance (e.g. the second Cardiology team) on an operation day. */
export type TeamView = {
  teamId: number;
  teamName: string;
  teamInstanceNo: number;
  spots: TeamViewSpot[];
};

/** One employee type line of a team instance. */
export type TeamViewSpot = {
  teamId: number;
  teamInstanceNo: number;
  employeeTypeId: number;
  employeeType: EmployeeTypeDto;
  user?: OpDayDetailUserProfileDto;
};

export type ConfigurationDatatype = 'BOOLEAN' | 'TEXT' | 'NUMBER' | 'DATE' | 'PICKLIST';

export type PicklistOptionDto = {
    id: number;
    picklistKey: string;
    picklistValue: string;
    displayValue: string;
    displayImageUrl: string;
};

export type CompanyConfigurationDto = {
    id: number;
    companyId: number;
    sortOrder: number;
    configurationName: string;
    configurationDatatype: ConfigurationDatatype;
    configurationValue: string;
    validationRegularExpression: string;
    label: string;
    description: string;
    displayImageUrl?: string;
    picklistGroupName?: string;
    picklistOptions: PicklistOptionDto[];
};
