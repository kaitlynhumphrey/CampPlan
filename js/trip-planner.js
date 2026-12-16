'use strict';

let selectedCampgrounds = [];
let editingTripIndex = localStorage.getItem('editingTripIndex');
let existingTripName = '';

function loadSavedTrip() {
  if (editingTripIndex !== null) {
    let savedTrips = JSON.parse(localStorage.getItem('savedTrips')) || [];
    let trip = savedTrips[editingTripIndex];

    if (trip) {
      selectedCampgrounds = trip.campgrounds;
      existingTripName = trip.name;

      displayTrip();
    }

    localStorage.removeItem('editingTripIndex');
  }
}
// Requires js/parks-api.js to be loaded first

function searchCampsites() {
  const facilityFilters = Array.from(
    document.querySelectorAll('.facility-filter input:checked'),
  ).map((el) => el.value);

  const activityFilters = Array.from(
    document.querySelectorAll('.activity-filter input:checked'),
  ).map((el) => el.value);

  let region = document.getElementById('region').value;

  const query = new Query([], activityFilters, facilityFilters, null, 20);
  loadParks(query, region);
}

//--------------------------------------
//  Returns new .park-card article element.
//--------------------------------------
function createParkCard(park) {
  const card = document.createElement('article');
  card.classList.add('park-card', 'container');

  // Photo
  if (park.parkPhotos) {
    const img = document.createElement('img');
    img.src = park.parkPhotos[0];
    img.alt = park.parkName;
    img.loading = 'lazy';
    card.appendChild(img);
  }

  // Park Info container
  const parkInfo = document.createElement('div');
  parkInfo.classList.add('park-info');

  //Button Div
  const buttonDiv = document.createElement('div');

  // Park Name
  const title = document.createElement('h3');
  title.textContent = park.parkName;
  title.title = park.parkName; // Add full name to tooltip for truncated names.
  title.classList.add('park-name');
  parkInfo.appendChild(title);

  // Park location
  const location = document.createElement('p');
  location.classList.add('location');
  location.textContent = park.region;
  parkInfo.appendChild(location);

  // Park Add Button
  const button = document.createElement('button');
  button.innerText = 'Add';
  button.className = 'addButton';
  buttonDiv.appendChild(button);

  // Park Add Button Functionality
  button.addEventListener('click', () => {
    const audio = new Audio('audio/mixkit-typewriter-soft-click-1125.wav');
    audio.play();
    const depart = prompt('Please enter the name of your place of departure');
    addToOverview(park.parkName, depart, park.parkName);
  });

  // Park facilities & activities
  if (park.facilityTypes.length) {
    parkInfo.appendChild(
      createAttributeGroup('Facilities', park.facilityTypes, 'facilities'),
    );
  }
  if (park.activityTypes.length) {
    parkInfo.appendChild(
      createAttributeGroup('Activities', park.activityTypes, 'activities'),
    );
  }

  let addButton = document.createElement('button');
  addButton.type = 'button';
  addButton.textContent = 'Add to Trip';
  addButton.classList.add('add-trip-btn');

  addButton.onclick = function () {
    addCampground(park);
  };

  parkInfo.appendChild(addButton);

  card.appendChild(parkInfo);
  return card;
}

function addCampground(park) {
  let arrival = document.getElementById('arriveDate').value;
  let departure = document.getElementById('departDate').value;

  if (arrival === '' || departure === '') {
    alert('Please select arrival and departure dates.');
    return;
  }

  if (departure <= arrival) {
    alert('Departure must be after arrival.');
    return;
  }

  let campground = {
    name: park.parkName,
    image: park.parkPhotos[0] || '',
    arrival: arrival,
    departure: departure,
    activities: park.activityTypes,
    savedActivities: [
      {
        startDate: '',
        endDate: '',
        activityName: '',
      },
    ],
  };

  selectedCampgrounds.push(campground);
  displayTrip();
}

function displayTrip() {
  let stops = document.getElementById('selectedStops');

  stops.innerHTML = '';

  if (selectedCampgrounds.length === 0) {
    stops.innerHTML = '<p>No campgrounds added yet.</p>';
  }

  for (let i = 0; i < selectedCampgrounds.length; i++) {
    let campground = selectedCampgrounds[i];

    stops.innerHTML += `
            <article class="stop-container">
                <span class="stop-number">${i + 1}</span>
                <h3>${campground.name}</h3>
                <p>Arrive: ${campground.arrival}</p>
                <p>Depart: ${campground.departure}</p>
                <button type="button" class="link-btn"
                  onclick="editDates(${i})">
                    Edit Dates
                </button>
                <button type="button" class="link-btn"
                    onclick="removeCampground(${i})">
                    Remove
                </button>
            </article>
        `;
  }
}

function removeCampground(index) {
  selectedCampgrounds.splice(index, 1);
  displayTrip();
}

function saveTrip() {
  if (selectedCampgrounds.length === 0) {
    alert('Please add at least one campground.');
    return;
  }

  let tripName = prompt('Enter a name for your trip:', existingTripName);

  if (tripName === null || tripName.trim() === '') {
    return;
  }

  let startDate = selectedCampgrounds[0].arrival;
  let endDate = selectedCampgrounds[0].departure;

  for (let i = 0; i < selectedCampgrounds.length; i++) {
    if (selectedCampgrounds[i].arrival < startDate) {
      startDate = selectedCampgrounds[i].arrival;
    }

    if (selectedCampgrounds[i].departure > endDate) {
      endDate = selectedCampgrounds[i].departure;
    }
  }

  let trip = {
    name: tripName,
    startDate: startDate,
    endDate: endDate,
    campgrounds: selectedCampgrounds,
  };

  let savedTrips = JSON.parse(localStorage.getItem('savedTrips')) || [];

  if (editingTripIndex !== null && savedTrips[editingTripIndex]) {
    savedTrips[editingTripIndex] = trip;
  } else {
    savedTrips.push(trip);
  }

  localStorage.setItem('savedTrips', JSON.stringify(savedTrips));

  window.location.href = 'saved-plans.html';
}

//--------------------------------------
//  Returns a labelled group of attribute "pills".
//  Only the first `maxVisible` items are shown; the rest are
//  hidden behind a "+N more" pill that expands the list when clicked.
//--------------------------------------
const MAX_VISIBLE_ATTRIBUTES = 4;

function createAttributeGroup(label, items, modifierClass) {
  const group = document.createElement('div');
  group.classList.add('park-attributes');

  const heading = document.createElement('h4');
  heading.classList.add('park-attributes-heading');
  heading.textContent = label;
  group.appendChild(heading);

  const list = document.createElement('ul');
  list.classList.add('park-attributes-list', modifierClass);

  items.forEach((item, i) => {
    const listItem = createListItem(item);
    if (i >= MAX_VISIBLE_ATTRIBUTES) listItem.hidden = true;
    list.appendChild(listItem);
  });

  const hiddenCount = items.length - MAX_VISIBLE_ATTRIBUTES;
  if (hiddenCount > 0) {
    const moreItem = document.createElement('li');
    moreItem.classList.add('more');

    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.textContent = `+${hiddenCount} more`;
    moreBtn.addEventListener('click', () => {
      list.querySelectorAll('li[hidden]').forEach((li) => (li.hidden = false));
      moreItem.remove();
    });

    moreItem.appendChild(moreBtn);
    list.appendChild(moreItem);
  }

  group.appendChild(list);
  return group;
}

function addToOverview(parkNameText, arrivalText, departureText) {
  const tripOverview = document.getElementById('tripOverview');
  const stopContainer = document.createElement('article');
  stopContainer.className = 'stop-container';
  //Define elements for the article
  const parkName = document.createElement('h3');
  const arrival = document.createElement('span');
  const departure = document.createElement('span');
  const remove = document.createElement('button');
  //Set their contents
  parkName.innerText = parkNameText;
  //is this jank... yes... Stop being so judgemental :P
  arrival.innerText = String(arrivalText + ' --> ');
  departure.innerText = departureText;
  remove.innerText = 'Remove';
  //set their class
  parkName.className = 'park-name';
  arrival.className = 'arrival';
  departure.className = 'depart';
  remove.className = 'link-btn';
  remove.type = 'button';
  //Add functionality to remove button
  remove.addEventListener('click', () => {
    stopContainer.remove();
  });
  //add them to the article
  stopContainer.appendChild(parkName);
  stopContainer.appendChild(arrival);
  stopContainer.appendChild(departure);
  stopContainer.appendChild(remove);
  //add the article to the section
  tripOverview.appendChild(stopContainer);
}

function createListItem(textContent) {
  let listItem = document.createElement('li');
  listItem.textContent = textContent;
  return listItem;
}

//--------------------------------------
//  Fetches parks and renders them into #parksGrid.
//  filters: { campingTypes: [], facilities: [], activities: [] }
//--------------------------------------
async function loadParks(query, region) {
  const parksGrid = document.getElementById('parksGrid');
  const api = new ApiInterace();

  try {
    const parks = await api.fetchSites(query.query, query.variables);

    let results = [];

    for (let i = 0; i < parks.length; i++) {
      let park = parks[i];

      if (
        region === '' ||
        (park.region &&
          park.region.toLowerCase().includes(region.toLowerCase()))
      ) {
        results.push(park);
      }
    }

    parksGrid.innerHTML = '';

    for (let i = 0; i < results.length; i++) {
      parksGrid.appendChild(createParkCard(results[i]));
    }

    if (results.length === 0) {
      parksGrid.innerHTML = '<p>No matching campgrounds found.</p>';
    }
  } catch (err) {
    console.error("Couldn't load parks:", err);
    parksGrid.innerHTML = '<p>Unable to load campgrounds.</p>';
  }
}

loadSavedTrip();
searchCampsites();

const form = document.getElementById('searchForm');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  searchCampsites();
});

function clearFilters() {
  document.getElementById('region').value = '';

  let checkboxes = document.querySelectorAll('.checkbox-item input');

  for (let i = 0; i < checkboxes.length; i++) {
    checkboxes[i].checked = false;
  }

  searchCampsites();
}

function editDates(index) {
  let campground = selectedCampgrounds[index];

  let arrival = document.getElementById('arriveDate').value;
  let departure = document.getElementById('departDate').value;

  if (arrival === '' || departure === '') {
    alert('Please select new arrival and departure dates.');
    return;
  }

  if (departure <= arrival) {
    alert('Departure must be after arrival.');
    return;
  }

  campground.arrival = arrival;
  campground.departure = departure;

  displayTrip();
}

//--------------------------------------
//  Opens/closes a sidebar dropdown on tablet & mobile.
//  Only one dropdown can be open at a time.
//--------------------------------------
function togglePanel(event) {
  const toggle = event.currentTarget;
  const content = document.getElementById(toggle.getAttribute('aria-controls'));
  const isOpen = !content.classList.contains('open');

  document.querySelectorAll('.panel-toggle').forEach((otherToggle) => {
    const otherContent = document.getElementById(
      otherToggle.getAttribute('aria-controls'),
    );

    otherContent.classList.remove('open');
    otherToggle.setAttribute('aria-expanded', false);
  });

  content.classList.toggle('open', isOpen);
  toggle.setAttribute('aria-expanded', isOpen);
}

document.querySelectorAll('.panel-toggle').forEach((toggle) => {
  toggle.addEventListener('click', togglePanel);
});
