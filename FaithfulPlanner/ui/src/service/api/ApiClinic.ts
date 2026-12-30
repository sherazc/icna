import { UserProfileActiveFilter } from "../service-types";
import type {
  AuthUserTokenDto,
  CompanyConfigurationDto,
  CompanyDto,
  EmployeeGroupDto,
  EmployeeGroupTypesDto,
  LoginRequest,
  OpDayDetailDto,
  OperationDayDto,
  PasswordUpdateDto,
  RegistrationDto,
  ScheduleDto,
  TeamDto,
  UserProfileDto
} from "../service-types";
import { touchString } from "../utilities";
import {
  addHeadersInRequest,
  callApiIntercept,
  type ApiHeaders,
  type ApiRequest,
  type InterceptorCallBacks
} from "./ApiCore";

export const baseUrl = import.meta.env.VITE_API_BASE_PATH;

const CONTENT_JSON_HEADER = (): ApiHeaders => [["Content-Type", "application/json"]]

export const clinicEndpoints = () => {
  return {
    epCompany: () => `${baseUrl}/api/company`,
    epCompanySlugExists: (slug: string) => `${baseUrl}/api/company/slug-exists?slug=${encodeURIComponent(slug)}`,
    epCompanyBySlug: (slug: string) => `${baseUrl}/api/company/slug/${encodeURIComponent(slug)}`,
    epLoginToken: () => `${baseUrl}/api/login/token`,
    epLoginRefresh: () => `${baseUrl}/api/login/refresh`,
    epSaveRegistration: () => `${baseUrl}/api/registration`,
    epEmployeeGroup: (companyId: number) => `${baseUrl}/api/company/${companyId}/employee-group`,
    epUserProfile: (companyId: number) => `${baseUrl}/api/company/${companyId}/user-profile`,
    epUsersScheduled: (companyId: number, groupId: number, operationDayId: number, scheduled: boolean) =>
      `${baseUrl}/api/company/${companyId}/user-profile/group/${groupId}/operation-day/${operationDayId}?scheduled=${scheduled}`,
    epOperationDay: (companyId: number) => `${baseUrl}/api/company/${companyId}/operation-day`,
    // TODO: Search Operation Date Controller is already created. Create the API method. Create date filter in Dashboard. 
    // epOperationDaySearch: (companyId: number) => `${baseUrl}/api/company/${companyId}/operation-day/search`,
    epOpDayDetail: (companyId: number) => `${baseUrl}/api/company/${companyId}/operation-day-detail`,
    epSchedule: () => `${baseUrl}/api/schedule`,
    epTeams: (companyId: number) => `${baseUrl}/api/company/${companyId}/teams`,
    epCompanyConfiguration: (companyId: number) => `${baseUrl}/api/company/${companyId}/configuration`,
  }
}

export const clinicApis = (commonHeaders?: ApiHeaders, interceptorCbs?: InterceptorCallBacks) => {
  const endpoints = clinicEndpoints();
  const api = {
    getAllCompanies: (): Promise<CompanyDto[]> => {
      const endpoint = endpoints.epCompany();
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    getCompanyById: (companyId: number): Promise<CompanyDto> => {
      const endpoint = `${endpoints.epCompany()}/${companyId}`;
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    updateCompany: (company: CompanyDto): Promise<CompanyDto> => {
      const endpoint = endpoints.epCompany();
      const request: ApiRequest = {
        endpoint,
        method: "PUT",
        payload: company,
        headers: CONTENT_JSON_HEADER()
      };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    companySlugExists: (slug: string): Promise<boolean> => {
      const endpoint = endpoints.epCompanySlugExists(slug);
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    getCompanyBySlug: (companySlugNameUrl: string): Promise<CompanyDto> => {
      const endpoint = endpoints.epCompanyBySlug(companySlugNameUrl);
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    login: (loginRequest: LoginRequest): Promise<AuthUserTokenDto> => {
      const endpoint = endpoints.epLoginToken();
      const request: ApiRequest = { endpoint, skipAuthRetry: true };

      const encodedUserPassword =
        btoa(`${loginRequest.companyId}/${loginRequest.email}:${loginRequest.userPassword}`);

      const authenticationHeaders: ApiHeaders = [["Authorization", `Basic ${encodedUserPassword}`]];
      // Removed because it adds Bearer Authorization header
      // addHeadersInRequest(request, commonHeaders);
      addHeadersInRequest(request, authenticationHeaders);

      return callApiIntercept(request, interceptorCbs);
    },
    refreshToken: (refreshToken: string): Promise<AuthUserTokenDto> => {
      const endpoint = endpoints.epLoginRefresh();
      const request: ApiRequest = {
        endpoint,
        method: "POST",
        payload: { refreshToken },
        headers: CONTENT_JSON_HEADER(),
        skipAuthRetry: true
      };
      return callApiIntercept(request, interceptorCbs);
    },
    saveRegistration: (registrationDto: RegistrationDto): Promise<RegistrationDto> => {
      const endpoint = endpoints.epSaveRegistration();
      const request: ApiRequest = {
        endpoint,
        method: "PUT",
        payload: registrationDto,
        headers: CONTENT_JSON_HEADER()
      };
      // addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    getEmployeeGroupsTypes: (companyId: number): Promise<EmployeeGroupTypesDto[]> => {
      // epEmployeeGroupsTypes: (companyId: number) => `${baseUrl}/api/company/${companyId}/employee-group/types`,
      const endpoint = `${endpoints.epEmployeeGroup(companyId)}/types`;
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    saveEmployeeGroupsTypes: (companyId: number, employeeGroupsTypes: EmployeeGroupTypesDto[]): Promise<EmployeeGroupTypesDto[]> => {
      const endpoint = `${endpoints.epEmployeeGroup(companyId)}/types`;
      const request: ApiRequest = {
        endpoint,
        method: "POST",
        payload: employeeGroupsTypes,
        headers: CONTENT_JSON_HEADER()
      };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    countEmployeeGroups: (companyId: number): Promise<number> => {
      const endpoint = `${endpoints.epEmployeeGroup(companyId)}/count`;
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    getEmployeeGroups: (companyId: number): Promise<EmployeeGroupDto[]> => {
      const endpoint = endpoints.epEmployeeGroup(companyId);
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    getEmployeeGroup: (companyId: number, groupId: number): Promise<EmployeeGroupDto> => {
      const endpoint = `${endpoints.epEmployeeGroup(companyId)}/${groupId}`;
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    getEmployeeGroupTypes: (companyId: number, groupId: number): Promise<EmployeeGroupTypesDto> => {
      const endpoint = `${endpoints.epEmployeeGroup(companyId)}/${groupId}/types`;
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    switchGroup: (companyId: number, userProfileId: number, groupId?: number): Promise<UserProfileDto> => {
      const params = new URLSearchParams();
      if (groupId) {
        params.append('groupId', touchString(groupId));
      }
      params.append('userProfileId', touchString(userProfileId));
      const endpoint = `${endpoints.epEmployeeGroup(companyId)}/switch-group?${params.toString()}`;
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    getUserProfileEmployeeTypes: (companyId: number, groupId: number, activeFilter = UserProfileActiveFilter.ACTIVE): Promise<UserProfileDto[]> => {
      const endpoint = `${endpoints.epUserProfile(companyId)}/group/${groupId}?active=${activeFilter}`;
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    saveUserProfileEmployeeTypes: (companyId: number, user: UserProfileDto, makeAdmin: boolean): Promise<UserProfileDto> => {
      const endpoint = `${endpoints.epUserProfile(companyId)}?makeAdmin=${makeAdmin}`;
      const request: ApiRequest = {
        endpoint, method: "POST",
        payload: user,
        headers: CONTENT_JSON_HEADER()
      };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    hasUsersInGroup: (companyId: number, groupId: number): Promise<boolean> => {
      const endpoint = `${endpoints.epUserProfile(companyId)}/group/${groupId}/has-users`;
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    getUserProfile: (companyId: number, userProfileId: number): Promise<UserProfileDto> => {
      const endpoint = `${endpoints.epUserProfile(companyId)}/${userProfileId}`;
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    deleteUserProfile: (companyId: number, userProfileId: number): Promise<string> => {
      const endpoint = `${endpoints.epUserProfile(companyId)}/${userProfileId}`;
      const request: ApiRequest = { endpoint, method: "DELETE" };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    passwordUpdate: (companyId: number, passwordUpdateDto: PasswordUpdateDto): Promise<boolean> => {
      const endpoint = `${endpoints.epUserProfile(companyId)}/password-update`;
      const request: ApiRequest = {
        endpoint,
        method: "POST",
        payload: passwordUpdateDto,
        headers: CONTENT_JSON_HEADER()
      };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    operationDaySave: (companyId: number, operationDayDto: OperationDayDto, sendEmailNotification: boolean): Promise<OperationDayDto> => {
      const endpoint = `${endpoints.epOperationDay(companyId)}?sendEmailNotification=${sendEmailNotification}`;
      const request: ApiRequest = {
        endpoint,
        method: "POST",
        payload: operationDayDto,
        headers: CONTENT_JSON_HEADER()
      };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    operationDayAll: (companyId: number): Promise<OperationDayDto[]> => {
      const endpoint = endpoints.epOperationDay(companyId);
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    operationDayDelete: (companyId: number, operationDayId: number): Promise<boolean> => {
      const endpoint = `${endpoints.epOperationDay(companyId)}/${operationDayId}`;
      const request: ApiRequest = { endpoint, method: "DELETE" };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    operationDayFind: (companyId: number, serviceDateString: string): Promise<OperationDayDto[]> => {
      let endpoint = endpoints.epOperationDay(companyId);
      endpoint = `${endpoint}?date-string=${serviceDateString}`
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    opDayDetailFind: (companyId: number, beforeDateIso?: string, afterDateIso?: string): Promise<OpDayDetailDto[]> => {
      let endpoint = endpoints.epOpDayDetail(companyId);
      const params = new URLSearchParams();

      if (afterDateIso) {
        params.append('after', afterDateIso);
      }
      if (beforeDateIso) {
        params.append('before', beforeDateIso);
      }

      const queryString = params.toString();
      endpoint = queryString ? `${endpoint}?${queryString}` : endpoint;
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    opDayDetailGet: (companyId: number, operationDayId: number): Promise<OpDayDetailDto> => {
      let endpoint = endpoints.epOpDayDetail(companyId);
      endpoint = `${endpoint}/${operationDayId}`
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    usersScheduled: (companyId: number, groupId: number, operationDayId: number, scheduled: boolean): Promise<UserProfileDto[]> => {
      const endpoint = endpoints.epUsersScheduled(companyId, groupId, operationDayId, scheduled);
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    scheduleUser: (schedule: ScheduleDto): Promise<ScheduleDto> => {
      const endpoint = endpoints.epSchedule();
      const request: ApiRequest = {
        endpoint,
        method: "POST",
        payload: schedule,
        headers: CONTENT_JSON_HEADER()
      };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    scheduleMoveUser: (schedule: ScheduleDto): Promise<ScheduleDto> => {
      const endpoint = `${endpoints.epSchedule()}/move`;
      const request: ApiRequest = {
        endpoint,
        method: "PUT",
        payload: schedule,
        headers: CONTENT_JSON_HEADER()
      };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    unscheduleUser: (operationDayId: number, userProfileId: number): Promise<boolean> => {
      let endpoint = endpoints.epSchedule();
      endpoint = `${endpoint}/operation-day/${operationDayId}/user-profile/${userProfileId}`
      const request: ApiRequest = { endpoint, method: "DELETE" };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    teamsGet: (companyId: number): Promise<TeamDto[]> => {
      const endpoint = endpoints.epTeams(companyId);
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    teamsSave: (companyId: number, teams: TeamDto[]): Promise<TeamDto[]> => {
      const endpoint = endpoints.epTeams(companyId);
      const request: ApiRequest = {
        endpoint,
        method: "POST",
        payload: teams,
        headers: CONTENT_JSON_HEADER()
      };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    teamsDelete: (companyId: number, teamId: number): Promise<boolean> => {
      const endpoint = `${endpoints.epTeams(companyId)}/${teamId}`;
      const request: ApiRequest = { endpoint, method: "DELETE" };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    companyConfigurationsGet: (companyId: number): Promise<CompanyConfigurationDto[]> => {
      const endpoint = endpoints.epCompanyConfiguration(companyId);
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    companyConfigurationGetByName: (companyId: number, configurationName: string): Promise<CompanyConfigurationDto> => {
      const endpoint = `${endpoints.epCompanyConfiguration(companyId)}/name/${encodeURIComponent(configurationName)}`;
      const request: ApiRequest = { endpoint };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },
    companyConfigurationsSave: (companyId: number, companyConfigurations: CompanyConfigurationDto[]): Promise<CompanyConfigurationDto[]> => {
      const endpoint = endpoints.epCompanyConfiguration(companyId);
      const request: ApiRequest = {
        endpoint,
        method: "POST",
        payload: companyConfigurations,
        headers: CONTENT_JSON_HEADER()
      };
      addHeadersInRequest(request, commonHeaders);
      return callApiIntercept(request, interceptorCbs);
    },

  };
  return api;
}


export const createAuthHeader = (authUserTokenDto: AuthUserTokenDto): ApiHeaders => ([[
  "Authorization", `Bearer ${authUserTokenDto.token}`
]]);

