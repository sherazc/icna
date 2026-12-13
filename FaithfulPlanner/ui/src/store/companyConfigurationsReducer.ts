import type { CompanyConfigurationDto } from "../service/service-types";

export const enum ActionNameCompanyConfigurations {
    setCompanyConfigurations = 'SET_COMPANY_CONFIGURATIONS',
    clearCompanyConfigurations = 'CLEAR_COMPANY_CONFIGURATIONS'
}

export type CompanyConfigurationsAction = {
    type: ActionNameCompanyConfigurations;
    payload: CompanyConfigurationDto[];
}

export const companyConfigurationsReducer = (
    companyConfigurationsState: CompanyConfigurationDto[],
    action: CompanyConfigurationsAction
): CompanyConfigurationDto[] => {
    switch (action.type) {
        case ActionNameCompanyConfigurations.setCompanyConfigurations:
            return action.payload
        case ActionNameCompanyConfigurations.clearCompanyConfigurations:
            return []
        default:
            return companyConfigurationsState;
    }
}
