import { useContext, useEffect } from "react";
import { AppContext } from "../store/context";
import { isAuthenticated } from "../service/authentication-services";
import { ActionNameCompanyConfigurations } from "../store/companyConfigurationsReducer";

/**
 * Loads company configurations in the store when the user is logged in but configurations are not loaded
 * (for example after a page refresh). Clears them when the user is logged out.
 */
export const useCompanyConfigurations = () => {
  const [{ clinicApis, authUserToken, companyConfigurations }, dispatch] = useContext(AppContext);
  const authenticated = isAuthenticated(true, authUserToken);
  const loadedCompanyId = companyConfigurations[0]?.companyId;

  useEffect(() => {
    if (!authenticated) {
      if (companyConfigurations.length > 0) {
        dispatch({ type: ActionNameCompanyConfigurations.clearCompanyConfigurations, payload: [] });
      }
      return;
    }
    if (loadedCompanyId === authUserToken.companyId) {
      return;
    }

    let cancelled = false;
    const loadCompanyConfigurations = async () => {
      try {
        const response = await clinicApis.companyConfigurationsGet(authUserToken.companyId);
        if (!cancelled) {
          dispatch({ type: ActionNameCompanyConfigurations.setCompanyConfigurations, payload: response });
        }
      } catch (error) {
        console.error("Failed to load company configurations:", error);
      }
    };
    loadCompanyConfigurations();
    return () => { cancelled = true; };
  }, [authenticated, authUserToken.companyId, loadedCompanyId]);
};
