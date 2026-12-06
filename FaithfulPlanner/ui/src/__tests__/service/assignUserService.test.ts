import { getFilteredUnscheduledUsers } from "../../service/assignUserService";
import type { OpDayDetailUserProfileDto, OperationDayTeamDto, UserProfileDto } from "../../service/service-types";

describe("Assigned User Service", () => {
  test("Filter user bug", () => {
    const filteredUnscheduledUser = getFilteredUnscheduledUsers(unscheduledUsersArray, scheduledUsersArray, filterString, requiredOpTeams);
    console.log(filteredUnscheduledUser);
  });
});


const filterString: string = "";

const requiredOpTeams: OperationDayTeamDto[] = [
  {
    "id": 33,
    "team": {
      "id": 12,
      "teamName": "Duluth Clinic General Team",
      "teamEmployeeTypes": [
        {
          "id": 160,
          "employeeType": {
            "id": 47,
            "typeName": "Triage"
          },
          "requiredEmployeeTypeCount": 2
        },
        {
          "id": 159,
          "employeeType": {
            "id": 24,
            "typeName": "Greetings"
          },
          "requiredEmployeeTypeCount": 2
        },
        {
          "id": 158,
          "employeeType": {
            "id": 25,
            "typeName": "Check in & Registration"
          },
          "requiredEmployeeTypeCount": 2
        },
        {
          "id": 157,
          "employeeType": {
            "id": 27,
            "typeName": "Check Out"
          },
          "requiredEmployeeTypeCount": 2
        }
      ]
    },
    "requiredTeamCount": 1
  }
];

const scheduledUsersArray: OpDayDetailUserProfileDto[] = [
  {
    "id": 54,
    "email": "aakritidkc@gmail.com",
    "firstName": "Aakriti",
    "lastName": "KC",
    "phoneNumber": "678-907-3158",
    "types": [
      {
        "id": 51,
        "typeName": " Health Fair General Volunteer"
      },
      {
        "id": 25,
        "typeName": "Check in & Registration"
      },
      {
        "id": 27,
        "typeName": "Check Out"
      },
      {
        "id": 49,
        "typeName": "EKG Tech"
      },
      {
        "id": 24,
        "typeName": "Greetings"
      },
      {
        "id": 48,
        "typeName": "Observer"
      },
      {
        "id": 50,
        "typeName": "Radiology Assistant"
      },
      {
        "id": 26,
        "typeName": "Scribe"
      },
      {
        "id": 47,
        "typeName": "Triage"
      }
    ],
    "assignment": {
      "id": 79,
      "operationDayId": 21,
      "userProfileId": 54,
      "teamId": 12,
      "employeeTypeId": 25,
      "teamInstanceNo": 1
    }
  },
  {
    "id": 41,
    "email": "baasim.nabi@gmail.com",
    "firstName": "Baasim",
    "lastName": "Nabi",
    "phoneNumber": "678-910-3571",
    "types": [
      {
        "id": 51,
        "typeName": " Health Fair General Volunteer"
      },
      {
        "id": 25,
        "typeName": "Check in & Registration"
      },
      {
        "id": 27,
        "typeName": "Check Out"
      },
      {
        "id": 49,
        "typeName": "EKG Tech"
      },
      {
        "id": 24,
        "typeName": "Greetings"
      },
      {
        "id": 48,
        "typeName": "Observer"
      },
      {
        "id": 50,
        "typeName": "Radiology Assistant"
      },
      {
        "id": 26,
        "typeName": "Scribe"
      },
      {
        "id": 47,
        "typeName": "Triage"
      }
    ],
    "assignment": {
      "id": 80,
      "operationDayId": 21,
      "userProfileId": 41,
      "teamId": 12,
      "employeeTypeId": 25,
      "teamInstanceNo": 1
    }
  },
  {
    "id": 83,
    "email": "charunrk@gmail.com",
    "firstName": "Charu",
    "lastName": "Kshirsagar",
    "phoneNumber": "770-707-6089",
    "types": [
      {
        "id": 51,
        "typeName": " Health Fair General Volunteer"
      },
      {
        "id": 25,
        "typeName": "Check in & Registration"
      },
      {
        "id": 27,
        "typeName": "Check Out"
      },
      {
        "id": 49,
        "typeName": "EKG Tech"
      },
      {
        "id": 24,
        "typeName": "Greetings"
      },
      {
        "id": 48,
        "typeName": "Observer"
      },
      {
        "id": 50,
        "typeName": "Radiology Assistant"
      },
      {
        "id": 26,
        "typeName": "Scribe"
      },
      {
        "id": 47,
        "typeName": "Triage"
      }
    ],
    "assignment": {
      "id": 81,
      "operationDayId": 21,
      "userProfileId": 83,
      "teamId": 12,
      "employeeTypeId": 27,
      "teamInstanceNo": 1
    }
  },
  {
    "id": 51,
    "email": "electricejaz@gmail.com",
    "firstName": "Ejaz",
    "lastName": "Haider Zaidi",
    "phoneNumber": "256-230-7206",
    "types": [
      {
        "id": 25,
        "typeName": "Check in & Registration"
      },
      {
        "id": 27,
        "typeName": "Check Out"
      },
      {
        "id": 49,
        "typeName": "EKG Tech"
      },
      {
        "id": 24,
        "typeName": "Greetings"
      },
      {
        "id": 48,
        "typeName": "Observer"
      },
      {
        "id": 50,
        "typeName": "Radiology Assistant"
      },
      {
        "id": 26,
        "typeName": "Scribe"
      },
      {
        "id": 47,
        "typeName": "Triage"
      }
    ],
    "assignment": {
      "id": 82,
      "operationDayId": 21,
      "userProfileId": 51,
      "teamId": 12,
      "employeeTypeId": 27,
      "teamInstanceNo": 1
    }
  },
  {
    "id": 36,
    "email": "nimra.khan1@gatech.edu",
    "firstName": "Nimra",
    "lastName": "Khan",
    "phoneNumber": "678-353-9959",
    "types": [
      {
        "id": 25,
        "typeName": "Check in & Registration"
      },
      {
        "id": 27,
        "typeName": "Check Out"
      },
      {
        "id": 49,
        "typeName": "EKG Tech"
      },
      {
        "id": 24,
        "typeName": "Greetings"
      },
      {
        "id": 48,
        "typeName": "Observer"
      },
      {
        "id": 50,
        "typeName": "Radiology Assistant"
      },
      {
        "id": 26,
        "typeName": "Scribe"
      },
      {
        "id": 47,
        "typeName": "Triage"
      }
    ],
    "assignment": {
      "id": 84,
      "operationDayId": 21,
      "userProfileId": 36,
      "teamId": 12,
      "employeeTypeId": 47,
      "teamInstanceNo": 1
    }
  },
  {
    "id": 38,
    "email": "sanglee1214@gmail.com",
    "firstName": "Sang",
    "lastName": "Lee",
    "phoneNumber": "706-442-0793",
    "types": [
      {
        "id": 51,
        "typeName": " Health Fair General Volunteer"
      },
      {
        "id": 25,
        "typeName": "Check in & Registration"
      },
      {
        "id": 27,
        "typeName": "Check Out"
      },
      {
        "id": 49,
        "typeName": "EKG Tech"
      },
      {
        "id": 24,
        "typeName": "Greetings"
      },
      {
        "id": 48,
        "typeName": "Observer"
      },
      {
        "id": 50,
        "typeName": "Radiology Assistant"
      },
      {
        "id": 26,
        "typeName": "Scribe"
      },
      {
        "id": 47,
        "typeName": "Triage"
      }
    ],
    "assignment": {
      "id": 83,
      "operationDayId": 21,
      "userProfileId": 38,
      "teamId": 12,
      "employeeTypeId": 47,
      "teamInstanceNo": 1
    }
  }
];

const unscheduledUsersArray: UserProfileDto[] = [
  {
    "id": 32,
    "email": "aleehafaraz@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Aleeha",
    "lastName": "Chaudhry",
    "phoneNumber": "404-966-8855",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 57,
    "email": "aleenakhais@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Aleena",
    "lastName": "Khais",
    "phoneNumber": "678-920-4978",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 127,
    "email": "alena.x315@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Alena",
    "lastName": "Sulaiman",
    "phoneNumber": "708-994-9878",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 82,
    "email": "Alischoolacc375@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Ali",
    "lastName": "Ahmed",
    "phoneNumber": "678-622-8851",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 64,
    "email": "amal.panjwani@emory.edu",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Amal",
    "lastName": "Panjwani",
    "phoneNumber": "901-800-7139",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 74,
    "email": "tamie44442@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Amie",
    "lastName": "Tamba",
    "phoneNumber": "229-417-4188",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 81,
    "email": "aminah0306@icloud.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Aminah",
    "lastName": "Aleem",
    "phoneNumber": "470-358-1378",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 80,
    "email": "amrkhaled1377@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Amr",
    "lastName": "Abdelkawy",
    "phoneNumber": "470-606-1480",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 70,
    "email": "ashaikh80@gatech.edu",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Aneesah",
    "lastName": "Shaikh",
    "phoneNumber": "770-268-9094",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 43,
    "email": "areelqureshi5@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Areel",
    "lastName": "Qureshi",
    "phoneNumber": "914-491-8712",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 40,
    "email": "iayaannabi@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Ayaan",
    "lastName": "Nabi",
    "phoneNumber": "678-357-4629",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 120,
    "email": "azibrrana@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Azib",
    "lastName": "Rana",
    "phoneNumber": "470-455-6545",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 52,
    "email": "calvinzhu678@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Calvin",
    "lastName": "Zhu",
    "phoneNumber": "678-758-7261",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 62,
    "email": "catherinekong.2503@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Catherine",
    "lastName": "Kong",
    "phoneNumber": "678-545-5986",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 42,
    "email": "paltaceylin38@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Ceylin",
    "lastName": "Palta",
    "phoneNumber": "470-556-1045",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 61,
    "email": "duasheikh5505@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Dua",
    "lastName": "Sheikh",
    "phoneNumber": "865-340-1176",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 45,
    "email": "dreenassaeid@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Enas",
    "lastName": "Saied",
    "phoneNumber": "470-331-0444",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 59,
    "email": "faiyaznaquib@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Faiyaz",
    "lastName": "Hoque",
    "phoneNumber": "706-449-9889",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 26,
    "email": "fardiniahmed@hotmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Fardin",
    "lastName": "Ahmed",
    "phoneNumber": "706-308-2533",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 75,
    "email": "habsamohamed1119@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Habsa",
    "lastName": "Mohamed",
    "phoneNumber": "470-263-6232",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 46,
    "email": "haneenshah7@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Haneen",
    "lastName": "Shah",
    "phoneNumber": "770-560-1464",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 78,
    "email": "Hindsahraoui.01@icloud.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Hind",
    "lastName": "Sahraoui",
    "phoneNumber": "404-552-9465",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 27,
    "email": "javeriaarfan2@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Javeria",
    "lastName": "Arfan",
    "phoneNumber": "678-760-9489",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 49,
        "typeName": "EKG Tech"
      },
      {
        "id": 24,
        "typeName": "Greetings"
      },
      {
        "id": 27,
        "typeName": "Check Out"
      },
      {
        "id": 50,
        "typeName": "Radiology Assistant"
      },
      {
        "id": 51,
        "typeName": " Health Fair General Volunteer"
      },
      {
        "id": 26,
        "typeName": "Scribe"
      },
      {
        "id": 25,
        "typeName": "Check in & Registration"
      },
      {
        "id": 47,
        "typeName": "Triage"
      },
      {
        "id": 48,
        "typeName": "Observer"
      }
    ]
  },
  {
    "id": 72,
    "email": "jennah.elhaj07@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Jennah",
    "lastName": "Elhaj",
    "phoneNumber": "470-248-0001",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 123,
    "email": "zhujerry2007@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Jerry",
    "lastName": "Zhu",
    "phoneNumber": "912-312-6321",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 65,
    "email": "jjyao2@emory.edu",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Joanna",
    "lastName": "Yao",
    "phoneNumber": "862-283-9420",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 60,
    "email": "kalp.soni@emory.edu",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Kalp",
    "lastName": "Soni",
    "phoneNumber": "978-631-9174",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 33,
    "email": "kc1232111@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Khizra",
    "lastName": "Chaudhry",
    "phoneNumber": "404-955-5955",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 121,
    "email": "layannkashlan@emory.edu",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Layann",
    "lastName": "Kashlan",
    "phoneNumber": "404-820-7975",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 79,
    "email": "mah.abdelfattah92@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Mahmoud",
    "lastName": "Abdelfattah",
    "phoneNumber": "470-659-3526",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 67,
    "email": "19marondo@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Mariyah",
    "lastName": "Rondo",
    "phoneNumber": "216-855-2061",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 124,
    "email": "meena.seshadri@emory.edu",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Meena",
    "lastName": "Seshadri",
    "phoneNumber": "405-551-5311",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 77,
    "email": "adanmisky39@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Misky",
    "lastName": "Adan",
    "phoneNumber": "949-275-3604",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 66,
    "email": "mabulaila86@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Mohammad",
    "lastName": "Abu Leila",
    "phoneNumber": "678-231-8555",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 50,
    "email": "mouzen.zabalawi10@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Mouzen",
    "lastName": "Zabalawi",
    "phoneNumber": "404-901-3720",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 49,
        "typeName": "EKG Tech"
      },
      {
        "id": 24,
        "typeName": "Greetings"
      },
      {
        "id": 27,
        "typeName": "Check Out"
      },
      {
        "id": 50,
        "typeName": "Radiology Assistant"
      },
      {
        "id": 26,
        "typeName": "Scribe"
      },
      {
        "id": 25,
        "typeName": "Check in & Registration"
      },
      {
        "id": 47,
        "typeName": "Triage"
      },
      {
        "id": 48,
        "typeName": "Observer"
      }
    ]
  },
  {
    "id": 55,
    "email": "muneezaachaudhry@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Muneeza",
    "lastName": "Chaudhry",
    "phoneNumber": "678-365-1982",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 128,
    "email": "noman.muzna@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Munza",
    "lastName": "Noman",
    "phoneNumber": null,
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 58,
    "email": "mykellerm@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Mykelle Rio Madeline",
    "lastName": "Labaguis",
    "phoneNumber": "404-901-7001",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 53,
    "email": "naeemaqureshi2005@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Naeema",
    "lastName": "Qureshi",
    "phoneNumber": "470-525-3132",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 117,
    "email": "najoola80@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Nagla",
    "lastName": "Massud",
    "phoneNumber": "404-992-5544",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      },
      {
        "id": 25,
        "typeName": "Check in & Registration"
      },
      {
        "id": 48,
        "typeName": "Observer"
      }
    ]
  },
  {
    "id": 68,
    "email": "najamarobow@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Najama",
    "lastName": "Robow",
    "phoneNumber": "762-390-0447",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 37,
    "email": "nashra6866@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Nashra",
    "lastName": "Khan",
    "phoneNumber": "404-434-9727",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 30,
    "email": "natalie.bondu@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Natalie",
    "lastName": "Bondulich",
    "phoneNumber": "678-372-9120",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 29,
    "email": "nawalberhanu4@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Nawal",
    "lastName": "Berhanu",
    "phoneNumber": "470-416-2244",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 35,
    "email": "nehajayleaf@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Neha",
    "lastName": "Jain",
    "phoneNumber": "651-500-2235",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 71,
    "email": "nusrathcrashid444@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Nusrath",
    "lastName": "Chowdhury",
    "phoneNumber": "404-493-7359",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 122,
    "email": "oliverfazel@aol.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Oliver",
    "lastName": "Fazeli",
    "phoneNumber": "470-388-8275",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 63,
    "email": "parisharahman2002@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Parisha",
    "lastName": "Rahman",
    "phoneNumber": "636-399-5331",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 44,
    "email": "puja.j.raol@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Puja",
    "lastName": "Raol",
    "phoneNumber": "678-598-0323",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 47,
    "email": "rayyanshareef007@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Rayyan",
    "lastName": "Shareef",
    "phoneNumber": "678-815-4249",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 49,
    "email": "rayyan5972@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Rayyan",
    "lastName": "Syed",
    "phoneNumber": "404-729-7204",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 34,
    "email": "hoqueerida@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Rida",
    "lastName": "Hoque",
    "phoneNumber": "404-903-0230",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 39,
    "email": "rgmendo@emory.edu",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Rigo",
    "lastName": "Mendoza",
    "phoneNumber": "432-307-9908",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 73,
    "email": "ssmakkar1030@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Sahejveer",
    "lastName": "Makkar",
    "phoneNumber": "404-747-4363",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 56,
    "email": "salmasarhan33@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Salma",
    "lastName": "Sarhan",
    "phoneNumber": "470-596-7812",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 69,
    "email": "ss41769@uga.edu",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Samiha",
    "lastName": "Sarwar",
    "phoneNumber": "678-308-8224",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 31,
    "email": "saraelizabethbrown04@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Sara",
    "lastName": "Brown",
    "phoneNumber": "678-558-1316",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 48,
    "email": "shayan.siddiqi1950d@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Shayan",
    "lastName": "Siddiqi",
    "phoneNumber": "470-433-5593",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 76,
    "email": "sulaiman.ilyas1010@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Sulaiman",
    "lastName": "Ilyas",
    "phoneNumber": "770-906-7206",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 28,
    "email": "yusuf.barodawala@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Yusuf",
    "lastName": "Barodawala",
    "phoneNumber": "770-235-4990",
    "employeeGroupId": 6,
    "employeeTypes": []
  },
  {
    "id": 126,
    "email": "zademahayni@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Zade",
    "lastName": "Mahayni",
    "phoneNumber": "470-388-3228",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  },
  {
    "id": 125,
    "email": "zainfsyed2016@gmail.com",
    "userPassword": null,
    "companyId": 6,
    "firstName": "Zain",
    "lastName": "Syed",
    "phoneNumber": "470-738-4698",
    "employeeGroupId": 6,
    "employeeTypes": [
      {
        "id": 24,
        "typeName": "Greetings"
      }
    ]
  }
];