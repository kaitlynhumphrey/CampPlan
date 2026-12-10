'use strict';
// Requires js/parks-api.js and js/list-filters.js to be loaded first

const MAX_MATCHES = 12;

//--------------------------------------
//  Reads a comma separated data attribute into an array. Returns [] if the attribute is missing.
//--------------------------------------
function readDataList(input, attribute) {
  let value = input.dataset[attribute];

  if (!value) {
    return [];
  }

  return value.split(',');
}

//--------------------------------------
//  Collects filters from every checked answer.
//  Facility & activity codes are converted to the display names
//  the API expects, using the lookup tables in list-filters.js.
//  Returns { campingTypes: [], facilities: [], activities: [] }
//--------------------------------------
function collectFilters(checkedAnswers) {
  let camping = new Set();
  let facilities = new Set();
  let activities = new Set();

  checkedAnswers.forEach((input) => {
    readDataList(input, 'camping').forEach((type) => {
      if (campingTypes.includes(type)) camping.add(type);
    });

    readDataList(input, 'facilities').forEach((code) => {
      if (FACILITIES[code]) facilities.add(FACILITIES[code]);
    });

    readDataList(input, 'activities').forEach((code) => {
      if (ACTIVITIES[code]) activities.add(ACTIVITIES[code]);
    });
  });

  return {
    campingTypes: [...camping],
    facilities: [...facilities],
    activities: [...activities],
  };
}

//--------------------------------------
//  Returns the facilities & activities a park has
//  that the family asked for.
//--------------------------------------
function getMatches(park, filters) {
  let matches = [];

  for (let i = 0; i < filters.facilities.length; i++) {
    if (park.facilityTypes.includes(filters.facilities[i])) {
      matches.push(filters.facilities[i]);
    }
  }

  for (let i = 0; i < filters.activities.length; i++) {
    if (park.activityTypes.includes(filters.activities[i])) {
      matches.push(filters.activities[i]);
    }
  }

  return matches;
}

//--------------------------------------
//  Returns new .match-card article element.
//--------------------------------------
function createMatchCard(park, matches) {
  const card = document.createElement('article');
  card.classList.add('match-card', 'container');

  // Photo
  if (park.parkPhotos.length) {
    const img = document.createElement('img');
    img.src = park.parkPhotos[0];
    img.alt = park.parkName;
    img.loading = 'lazy';
    card.appendChild(img);
  }

  // Match Info container
  const matchInfo = document.createElement('div');
  matchInfo.classList.add('match-info');

  // Park Name
  const title = document.createElement('h3');
  title.textContent = park.parkName;
  title.classList.add('match-name');
  matchInfo.appendChild(title);

  // Park location
  if (park.region) {
    const location = document.createElement('p');
    location.classList.add('match-region');
    location.textContent = park.region;
    matchInfo.appendChild(location);
  }

  // Features this park has that matches responses
  if (matches.length) {
    const heading = document.createElement('h4');
    heading.classList.add('match-heading');
    heading.textContent = 'Great for your family';
    matchInfo.appendChild(heading);

    const list = document.createElement('ul');
    list.classList.add('match-list');

    matches.forEach((match) => {
      let listItem = document.createElement('li');
      listItem.textContent = match;
      list.appendChild(listItem);
    });

    matchInfo.appendChild(list);
  }

  card.appendChild(matchInfo);
  return card;
}

//--------------------------------------
//  Fetches parks for the chosen filters, ranks them by how many
//  answers they match, and renders the best ones into #matchResults.
//--------------------------------------
async function findMatches(filters) {
  const matchSection = document.getElementById('matchSection');
  const matchResults = document.getElementById('matchResults');
  const api = new ApiInterace();

  matchSection.hidden = false;
  matchResults.innerHTML = '<p>Finding your perfect spot...</p>';
  matchSection.scrollIntoView({ behavior: 'smooth' });

  const query = new Query(
    filters.campingTypes,
    filters.activities,
    filters.facilities,
    null,
    100,
  );

  try {
    const parks = await api.fetchSites(query.query, query.variables);

    let ranked = [];

    for (let i = 0; i < parks.length; i++) {
      ranked.push({
        park: parks[i],
        matches: getMatches(parks[i], filters),
      });
    }

    // Parks matching the most answers are shown first
    ranked.sort((a, b) => b.matches.length - a.matches.length);

    matchResults.innerHTML = '';

    if (ranked.length === 0) {
      matchResults.innerHTML =
        '<p>No matching campgrounds found. Try choosing a few different answers!</p>';
      return;
    }

    for (let i = 0; i < ranked.length && i < MAX_MATCHES; i++) {
      matchResults.appendChild(
        createMatchCard(ranked[i].park, ranked[i].matches),
      );
    }
  } catch (err) {
    console.error("Couldn't load parks:", err);
    matchResults.innerHTML = '<p>Unable to load campgrounds.</p>';
  }
}

const matcherForm = document.getElementById('matcherForm');

matcherForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const checkedAnswers = matcherForm.querySelectorAll('input:checked');

  if (checkedAnswers.length === 0) {
    alert('Please answer at least one question.');
    return;
  }

  findMatches(collectFilters(checkedAnswers));
});

matcherForm.addEventListener('reset', () => {
  document.getElementById('matchSection').hidden = true;
});
