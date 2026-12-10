import { Link, useLocation } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import { Authenticated } from "../components/auth/Authenticated";
import { useEmployeeGroups } from "../hook/useEmployeeGroups";
import { AppContext } from "../store/context";
import { prefixCompanySlugNameUrl } from "../service/navigation-service";
import { isAuthenticated, isContainNotContainsRoles, isContainsAllRoles } from "../service/authentication-services";
import { defaultUserProfileDto, type UserProfileDto } from "../service/service-types";

export default function AppNav() {
  const [{ companySlugName, authUserToken, clinicApis }] = useContext(AppContext);
  const containsCompanySlugName = companySlugName.id && companySlugName.id > 0;
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const employeeGroups = useEmployeeGroups();
  const [userProfile, setUserProfile] = useState<UserProfileDto>(defaultUserProfileDto());

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const isActive = (path: string) => {
    const isInPath = location.pathname.indexOf(path) > -1
    return isInPath ? "active" : "";
  };

  const rootUrl = isAuthenticated(true, authUserToken) ? prefixCompanySlugNameUrl(companySlugName, "/") : "/";

  const loadData = async (companyId: number, userProfileId: number) => {
    const userProfileResponse = await clinicApis.getUserProfile(companyId, userProfileId);
    if (userProfileResponse && userProfileResponse.id) {
      setUserProfile(userProfileResponse);
    }
  };

  const createEmployeeGroupMenuItem = () => {
    if (!employeeGroups || employeeGroups.length < 1) {
      return;
    }
    
    const isBasicOnlyUser = isContainNotContainsRoles(authUserToken, ["BASIC_USER"], ["ADMIN"]);
    const authUserEmployeeGroupId = userProfile.employeeGroupId ?? 0;

    return (employeeGroups.map((employeeGroup, index) => {
      if (isBasicOnlyUser && employeeGroup.id !== authUserEmployeeGroupId) {
        return <></>
      }
      const link = `/employee-group/${employeeGroup.id}`;
      return <li className="navItem" key={index}>
        <Link to={prefixCompanySlugNameUrl(companySlugName, link)} className={`navLink ${isActive(link)}`} onClick={closeMobileMenu}>
          {employeeGroup.groupName}
        </Link>
      </li>
    }));
  };


  useEffect(() => {
    if (authUserToken.companyId > 0 && authUserToken.userProfileId > 0) {
      loadData(authUserToken.companyId, authUserToken.userProfileId);
    }
  }, [authUserToken]);

  return (
    <>
      {/* Hamburger Menu Button */}
      <button className="hamburgerBtn" onClick={toggleMobileMenu}>
        <div className="hamburgerIcon">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </button>

      {/* Sidebar Overlay */}
      <div className={`sidebarOverlay ${mobileMenuOpen ? "active" : ""}`} onClick={closeMobileMenu}></div>

      {/* Sidebar */}
      <div className={`sidebar ${mobileMenuOpen ? "active" : ""}`} id="sidebar">
        <div className="sidebarHeader">
          <Link to={rootUrl} style={{ textDecoration: "none" }} onClick={closeMobileMenu}>
            <h1>{containsCompanySlugName ? companySlugName.companyName : "Faithful Planner"}</h1>
          </Link>
        </div>
        <ul className="navMenu">
          <Authenticated authenticated={false}>
            <li className="navItem">
              <Link to={prefixCompanySlugNameUrl(companySlugName, "/login")} className={`navLink ${isActive("/login")} ${location.pathname === "/" ? "active" : ""}`} onClick={closeMobileMenu}>
                Login
              </Link>
            </li>
          </Authenticated>
          {/*
          <li className="navItem">
            <Link to="/org-selection" className={`navLink ${isActive("/org-selection")}`} onClick={closeMobileMenu}>
              Select Organization
            </Link>
          </li>
*/}
          {employeeGroups.length > 0 && (
            <Authenticated>
              <li className="navItem">
                <Link to={prefixCompanySlugNameUrl(companySlugName, "/dashboard")} className={`navLink ${isActive("/dashboard")}`} onClick={closeMobileMenu}>
                  Dashboard
                </Link>
              </li>
            </Authenticated>
          )}
          {/*
          <li className="navItem superAdminOnly">
            <Link to="/org-management" className={`navLink ${isActive("/org-management")}`} onClick={closeMobileMenu}>
              Organization Management
            </Link>
          </li>
*/}
          <Authenticated>
            {createEmployeeGroupMenuItem()}
          </Authenticated>
          {/*
          <li className="navItem">
            <Link to="/schedules" className={`navLink ${isActive("/schedules")}`} onClick={closeMobileMenu}>
              Schedules
            </Link>
          </li>
          */}
          {/*
          <li className="navItem">
            <Link to="/shift-details" className={`navLink ${isActive("/shift-details")}`} onClick={closeMobileMenu}>
              Shift Details
            </Link>
          </li>
          */}
          {/*
          <li className="navItem">
            <Link to="/notifications" className={`navLink ${isActive("/notifications")}`} onClick={closeMobileMenu}>
              Notifications
            </Link>
          </li>
          */}

          <Authenticated>
            <li className="navItem">
              <Link to={prefixCompanySlugNameUrl(companySlugName, "/settings")} className={`navLink ${isActive("/settings")}`} onClick={closeMobileMenu}>
                Settings
              </Link>
            </li>
          </Authenticated>
          {/*
          <li className="navItem">
            <Link to="/volunteer-reports" className={`navLink ${isActive("/volunteer-reports")}`} onClick={closeMobileMenu}>
              Volunteer Reports
            </Link>
          </li>
*/}
        </ul>
      </div>
    </>
  );
}
