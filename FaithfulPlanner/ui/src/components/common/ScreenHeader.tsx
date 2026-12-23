import "./ScreenHeader.css"
import React, { useContext } from "react";
import { AppContext } from "../../store/context";
import { ActionNameAuthUser } from "../../store/authUserReducer";
import { useNavigate } from "react-router-dom";
import { prefixCompanySlugNameUrl } from "../../service/navigation-service";
import { Authenticated } from "../auth/Authenticated";

interface Props {
  screenName: string;
  children?: React.ReactNode;
}

export const ScreenHeader: React.FC<Props> = ({ screenName, children }) => {
  const [{ authUserToken, companySlugName }, dispatch] = useContext(AppContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch({
      type: ActionNameAuthUser.authUserLogout
    });
    navigate(prefixCompanySlugNameUrl(companySlugName, "/"));
  }

  return (
    <div className="header">
      <h2>{screenName} <span className="orgBadge" id="currentOrgBadge">{companySlugName.companyName}</span></h2>
      <div className="headerActions">
        {children}
        <span className="userName" title={authUserToken.subject}>
          <Authenticated shouldHaveRoles={["ADMIN"]}>
            <span className="adminShield" role="img" aria-label="Administrator" title="Administrator" />
          </Authenticated>
          <span className="userNameText">{authUserToken.subject}</span>
        </span>
        <button className="btn btnLogout" onClick={handleLogout}>Logout</button>
      </div>
    </div>
  );
};
