import type { TeamView, UserProfileDto } from "./service-types";
import { touchString } from "./utilities";

export const getFilteredUnscheduledUsers2 = (
  unscheduledUsersArray: UserProfileDto[],
  filterString: string, teamViews: TeamView[]): UserProfileDto[] => {

  return unscheduledUsersArray.filter(unscheduledUser => {
    const nameMatches = isNameMatches(unscheduledUser, filterString);
    if (!nameMatches) {
      return false;
    }

    const openSpotEmployeeTypeIds:number[] = [];
    
    teamViews.forEach(teamView => {
      teamView.spots.forEach(teamViewSpot => {
        if (!teamViewSpot.user && !openSpotEmployeeTypeIds.includes(teamViewSpot.employeeTypeId)) {
          openSpotEmployeeTypeIds.push(teamViewSpot.employeeTypeId);
        }
      });
    });

    const unscheduledUserEmployeeTypeIds:number[] = unscheduledUser.employeeTypes
      .map(employeeType => employeeType.id ?? 0);
    
    const unscheduledUserCouldBeScheduled = openSpotEmployeeTypeIds.some(
      openSpotEmployeeTypeId => unscheduledUserEmployeeTypeIds.includes(openSpotEmployeeTypeId));
      
    return unscheduledUserCouldBeScheduled;
  });
};




export const isNameMatches = (unscheduledUser: UserProfileDto, filterString: string) => {
  const first = touchString(unscheduledUser.firstName).toLowerCase();
  const last = touchString(unscheduledUser.lastName).toLowerCase();
  const full = `${first} ${last}`;
  const filterSmall = filterString.toLowerCase();

  return first.indexOf(filterSmall) > -1
    || last.indexOf(filterSmall) > -1
    || full.indexOf(filterSmall) > -1;
};
