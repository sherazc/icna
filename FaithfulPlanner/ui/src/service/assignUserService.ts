import type { TeamView, UserProfileDto } from "./service-types";
import { touchString } from "./utilities";

export const isNameMatches = (unscheduledUser: UserProfileDto, filterString: string) => {
  const first = touchString(unscheduledUser.firstName).toLowerCase();
  const last = touchString(unscheduledUser.lastName).toLowerCase();
  const full = `${first} ${last}`;
  const filterSmall = filterString.toLowerCase();

  return first.indexOf(filterSmall) > -1
    || last.indexOf(filterSmall) > -1
    || full.indexOf(filterSmall) > -1;
};


export const getFilteredUnscheduledUsers2 = (
  unscheduledUsersArray: UserProfileDto[],
  filterString: string, teamViews: TeamView[]): UserProfileDto[] => unscheduledUsersArray.filter(unscheduledUser => {

    const nameMatches = isNameMatches(unscheduledUser, filterString)

    return true;
  });