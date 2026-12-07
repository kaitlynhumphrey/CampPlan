// Data returned (one object per park)
// documentId
// parkName
// parkPhotos { imageUrl }: maximum one photo, URL or 'null'
// campingTypes: list of names
// activityTypes: list of names
// facilityTypes: list of names
// hasCampfireBan: boolean
// region: region name? If it exists

// Filters
// campingTypes: string[ ]  *MUST NOT BE NULL
// activityTypes: string[ ]
// facilityTypes: string[ ]
// hasCampfireBan: bool
// Different filters combine with AND, values within one list combine with OR
// ^ ur requesting protected areas
// lmk if you have any questions

class ApiInterace {
  constructor() {
    return 0;
  }
  async fetchSites(query, variables) {
    //fetches a list of items from the API given query and variables, returns a collection of campsite objects
    //this is built to be used with the query helper class kinda like, fetchSites(Query.query, Query.variables)
    const url = `https://bcparks.api.gov.bc.ca/graphql`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
    });

    const jason = await res.json();
    var siteList = [];
    console.log(jason)

    // populate siteList with campsites and return siteList
    jason.data.protectedAreas.forEach((object) => {
      siteList.push(
        new CampSite(
          object.documentId,
          object.protectedAreaName,
          this.parsePhotos(object.parkPhotos),
          this.parseCampingTypes(object.parkCampingTypes),
          this.parseActivties(object.parkActivities),
          this.parseFacilities(object.parkFacilities),
          object.hasCampfireBan,
          this.parseRegion(object.managementAreas),
        ),
      );
    });

    return siteList;
  }
  parseFacilities(facilities = []) {
    //hey whats this?! another putride method.. who would've guessed...
    var facilityList = [];
    facilities.forEach((facility) => {
      facilityList.push(facility.facilityType.facilityName);
    });
    return facilityList;
  }

  parsePhotos(photos = []) {
    //another disgusting methods
    //parses response object for image url's
    var photoList = [];
    photos.forEach((photo) => {
      photoList.push(photo.imageUrl);
    });
    return photoList;
  }

  parseActivties(activities = []) {
    //probably the ugliest method you've ever seen
    //parse response objects for thier activity types
    var activityList = [];
    activities.forEach((activityType) => {
      activityList.push(activityType.activityType.activityName);
    });
    return activityList;
  }

  parseCampingTypes(campingTypes = []) {
    //WOOPDY DOO, another. ugg. method.
    //parse response object for camping types
    var campingTypesList = [];
    campingTypes.forEach((object) => {
      campingTypesList.push(object.campingType.campingTypeName);
    });
    return campingTypesList;
  }

  parseRegion(managementAreas = []) {
    var region = null;
    managementAreas.forEach((managementArea) => {
      if (region == null && managementArea.region) {
        region = managementArea.region.regionName;
      }
    });
    return region;
  }
}

class Query {
  //helper class that simplifies passing params into the API call's query
  constructor(
    campingTypes = [],
    activityTypes = [],
    facilityTypes = [],
    hasCampfireBan = null,
    pageSize = 10,
  ) {
    this.filters = {};
    //if the params have length then add their contents as filters
    if (campingTypes.length) {
      this.filters.parkCampingTypes = {
        'campingType': { 'campingTypeName': { 'in': campingTypes } },
      };
    }
    if (activityTypes.length) {
      this.filters.parkActivities = {
        'activityType': { 'activityName': { 'in': activityTypes } },
      };
    }
    if (facilityTypes.length) {
      this.filters.parkFacilities = {
        'facilityType': { 'facilityName': { 'in': facilityTypes } },
      };
    }
    //if it's not null then add hasCampfireBan
    if (hasCampfireBan != null) {
      this.filters.hasCampfireBan = { 'eq': hasCampfireBan };
    }

    this.filters.parkPhotos = {
      'imageUrl': { 'notNull': true },
    };

    this.variables = { 'filters': this.filters };
    //this the base query
    this.query = `query ProtectedAreas($filters: ProtectedAreaFiltersInput) {
        protectedAreas(filters: $filters, pagination: { page: 1, pageSize: ${pageSize} }) {
            documentId
            protectedAreaName
            hasCampfireBan
            parkPhotos {
            imageUrl
            }
            parkActivities {
            activityType {
                activityName
            }
            }
            parkFacilities {
            facilityType {
                facilityName
            }
            }
            parkCampingTypes {
              campingType {
                campingTypeName
                }
            }
            managementAreas {
              region {
                regionName
              }
            }
        }
      }`;
  }
}

class CampSite {
  //this is a helper class to represent a campsite
  constructor(
    documentId,
    parkName,
    parkPhotos,
    campingTypes,
    activityTypes,
    facilityTypes,
    hasCampfireBan,
    region,
  ) {
    this.documentId = documentId;
    this.parkName = parkName;
    this.parkPhotos = parkPhotos;
    this.campingTypes = campingTypes;
    this.activityTypes = activityTypes;
    this.facilityTypes = facilityTypes;
    this.hasCampfireBan = hasCampfireBan;
    this.region = region;
    Object.freeze(this);
  }
}
