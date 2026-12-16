import { useContext, useEffect, useState } from "react";
import { AppContext } from "../../store/context";
import { FormState, type CompanyConfigurationDto, type CompanyDto, type ErrorDto } from "../../service/service-types";
import { ErrorField } from "../common/ErrorField";
import { Loading } from "../common/Loading";
import { ErrorForm } from "../common/ErrorForm";
import {
  companyConfigurationFieldName,
  toScErrorResponses,
  validateCompanyConfigurations,
  validateCompanyDetailsForm
} from "../../service/errors-helpers";
import { ActionNameCompanySlugName } from "../../store/companySlugNameReducer";
import { ActionNameCompanyConfigurations } from "../../store/companyConfigurationsReducer";
import { UI_THEME_OPTIONS } from "../../service/theme-service";

export const CompanyDetails = () => {
  const [{ clinicApis, companySlugName, companyConfigurations }, dispatch] = useContext(AppContext);
  const [company, setCompany] = useState<CompanyDto | undefined>();
  const [configurations, setConfigurations] = useState<CompanyConfigurationDto[]>([]);
  const [formErrors, setFormErrors] = useState<ErrorDto[]>([]);
  const [formState, setFormState] = useState<FormState>(FormState.FRESH);

  const onChangeTheme = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    setCompany(prev => prev && ({ ...prev, uiThemeId: value ? Number(value) : undefined }));
    setFormState(FormState.FRESH);
  };

  useEffect(() => {
    setCompany(companySlugName);
  }, [companySlugName]);

  useEffect(() => {
    setConfigurations(companyConfigurations);
  }, [companyConfigurations]);

  const onChangeConfiguration = (configuration: CompanyConfigurationDto, value: string) => {
    setConfigurations(prev => prev.map(c =>
      c.configurationName === configuration.configurationName ? { ...c, configurationValue: value } : c));
    setFormState(FormState.FRESH);
  };

  const renderConfiguration = (configuration: CompanyConfigurationDto) => {
    const id = companyConfigurationFieldName(configuration);
    return (
      <div className="formGroup" key={configuration.configurationName}>
        <label htmlFor={id}>{configuration.label}</label>
        {configuration.configurationDatatype === "BOOLEAN" ? (
          <div className="checkboxLabel">
            <input id={id} type="checkbox" checked={configuration.configurationValue === "true"}
              onChange={e => onChangeConfiguration(configuration, e.target.checked ? "true" : "false")} />
          </div>
        ) : renderConfigurationInput(configuration)}
        <small>{configuration.description}</small>
        <ErrorField errors={formErrors} fieldName={id} />
      </div>
    );
  };

  const renderConfigurationInput = (configuration: CompanyConfigurationDto) => {
    const id = companyConfigurationFieldName(configuration);
    const value = configuration.configurationValue;
    switch (configuration.configurationDatatype) {
      case "NUMBER":
        return <input id={id} type="number" value={value}
          onChange={e => onChangeConfiguration(configuration, e.target.value)} />;
      case "DATE":
        return <input id={id} type="date" value={value}
          onChange={e => onChangeConfiguration(configuration, e.target.value)} />;
      case "PICKLIST":
        return (
          <select id={id} value={value} onChange={e => onChangeConfiguration(configuration, e.target.value)}>
            {configuration.picklistOptions.map(option => (
              <option key={option.id} value={option.picklistValue}>{option.displayValue}</option>
            ))}
          </select>
        );
      default:
        return <input id={id} type="text" value={value}
          onChange={e => onChangeConfiguration(configuration, e.target.value)} />;
    }
  };

  const onChangeText = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = event.target;
    setCompany(prev => prev && ({ ...prev, [id]: value }));
    setFormState(FormState.FRESH);
  };

  const handleSubmit = async () => {
    if (!company) return;
    setFormErrors([]);
    const errors: ErrorDto[] = [
      ...validateCompanyDetailsForm(company),
      ...validateCompanyConfigurations(configurations)
    ];

    if (errors.length < 1) {
      setFormState(FormState.IN_PROGRESS);
      try {
        const saved = await clinicApis.updateCompany(company);
        dispatch({
          type: ActionNameCompanySlugName.companySlugNameUrlSet,
          payload: saved
        });
        const savedConfigurations = await clinicApis.companyConfigurationsSave(company.id!, configurations);
        dispatch({
          type: ActionNameCompanyConfigurations.setCompanyConfigurations,
          payload: savedConfigurations
        });
        setFormState(FormState.SUCCESSFUL);
      } catch (error) {
        errors.push(...toScErrorResponses(error));
        errors.push({ message: "Failed to update company details" });
        setFormState(FormState.FAILED);
      }
    } else {
      setFormState(FormState.FAILED);
    }
    setFormErrors(errors);
  };

  return (
    <div className="card">
      <h3>Company Details</h3>
      <ErrorForm formState={formState} errors={formErrors} />
      <Loading formState={formState} />
      {company &&
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
          <div className="formGroup">
            <label htmlFor="companyName">Organization Name</label>
            <input id="companyName" type="text"
              onChange={onChangeText}
              value={company.companyName}
            />
            <ErrorField errors={formErrors} fieldName="company.companyName" />
          </div>
          <div className="formGroup">
            <label htmlFor="uiThemeId">Theme</label>
            <select id="uiThemeId" value={company.uiThemeId ?? ""} onChange={onChangeTheme}>
              <option value="">Default</option>
              {UI_THEME_OPTIONS.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <ErrorField errors={formErrors} fieldName="uiThemeId" />
          </div>
          {[...configurations].sort((a, b) => a.sortOrder - b.sortOrder).map(renderConfiguration)}
          <div>
            <button type="submit" className="btn btnPrimary fullWidth marginTop15">Save</button>
          </div>
        </form>
      }
    </div>
  )
}
