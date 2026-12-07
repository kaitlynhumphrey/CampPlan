'use strict';
// Requires js/parks-api.js to be loaded first

function searchCampsites() {
  const facilityFilters = Array.from(
    document.querySelectorAll('.facility-filter input:checked'),
  ).map((el) => el.value);

  const activityFilters = Array.from(
    document.querySelectorAll('.activity-filter input:checked'),
  ).map((el) => el.value);

  const query = new Query([], activityFilters, facilityFilters, null, 10);
  loadParks(query);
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
  const button = document.createElement("button");
  button.innerText = "Add"
  button.className = "addButton"
  buttonDiv.appendChild(button);

  // Park Add Button Functionality 
  button.addEventListener("click", () => {
    const audio = new Audio("audio/mixkit-typewriter-soft-click-1125.wav")
    audio.play()
    const depart = prompt("Please enter the name of your place of departure");
    addToOverview(park.parkName,depart,park.parkName);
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

  card.appendChild(parkInfo);
  card.appendChild(buttonDiv);
  return card;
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


function addToOverview(parkNameText, arrivalText, departureText){
  const tripOverview = document.getElementById("tripOverview");
  const stopContainer = document.createElement("article");
  stopContainer.className = "stop-container"
  //Define elements for the article  
  const parkName = document.createElement("h3");
  const arrival = document.createElement("span");
  const departure = document.createElement("span");
  const remove = document.createElement("button")
  //Set their contents 
  parkName.innerText = parkNameText;
  //is this jank... yes... Stop being so judgemental :P
  arrival.innerText = String(arrivalText + " --> ");
  departure.innerText = departureText;
  remove.innerText = "Remove"
  //set their class
  parkName.className = "park-name";
  arrival.className = "arrival";
  departure.className = "depart";
  remove.className = "link-btn"
  remove.type = "button"
  //Add functionality to remove button
  remove.addEventListener("click", ()=>{
    stopContainer.remove()
  });
  //add them to the article 
  stopContainer.appendChild(parkName);
  stopContainer.appendChild(arrival);
  stopContainer.appendChild(departure);
  stopContainer.appendChild(remove)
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
async function loadParks(query) {
  const parksGrid = document.getElementById('parksGrid');
  const api = new ApiInterace();

  try {
    const parks = await api.fetchSites(query.query, query.variables);

    console.log(parks);

    // '...' is spread operator, it unpacks array elements
    parksGrid.replaceChildren(...parks.map(createParkCard));
  } catch (err) {
    console.error("Couldn't load parks:", err);
  }
}

searchCampsites();

const form = document.getElementById('searchForm');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  searchCampsites();
});
