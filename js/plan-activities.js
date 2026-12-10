"use strict";

//makes instances of all the input fields 
const planList = document.getElementById("planList");
const campgroundList = document.getElementById("campGroundSelect");
const activityList = document.getElementById("activityList");
const addActivityButton = document.getElementById("addActButton");
const activityRows = document.getElementById("activityRows");

//make a list of all of the saved trips 
let listOfPlans = JSON.parse(localStorage.getItem("savedTrips")) || [];

//populating the plan select tag
for (let i = 0; i < listOfPlans.length; i++) {
    const newOption = document.createElement("option");
    newOption.textContent = listOfPlans[i].name;
    newOption.value = i;
    planList.appendChild(newOption);
}

//add the event listeners to PLan and Campground select and the add button 
planList.addEventListener("change", onPlanSelect);
campgroundList.addEventListener("change", onCampgroundSelect);
addActivityButton.addEventListener("click", addActivity);

//running plan select by default to fill out the campground select 
if (listOfPlans.length > 0) {
    onPlanSelect();
} else {
    document.getElementById("activityPlanner").innerHTML =
        "<p>You have no trips to plan activities for yet</p>";
}

function onPlanSelect() {
    //clear the campground select each time a new plan is selected 
    campgroundList.innerHTML = "";
    activityList.innerHTML = "";

    //grab the current selected plan 
    const selectedPlan = listOfPlans[planList.value];
    if (!selectedPlan) return;

    //grab a list of its campgrounds
    const campgrounds = selectedPlan.campgrounds || [];

    //populate the camp ground select tag
    campgrounds.forEach((campground, index) => {
        const newOption = document.createElement("option");
        newOption.textContent = campground.name;
        newOption.value = index;
        campgroundList.appendChild(newOption);
    });

    //if there are campground select one by default to popualte the activites select element
    if (campgrounds.length > 0) {
        onCampgroundSelect();
    }
}

function onCampgroundSelect() {
    //clear the activity select element
    activityList.innerHTML = "";

    //get the select plan, if there is none then return out
    const selectedPlan = listOfPlans[planList.value];
    if (!selectedPlan) return;

    //get the current campground, if there is none then return out
    const campground = (selectedPlan.campgrounds || [])[campgroundList.value];
    if (!campground) return;

    //populate activty select element with activiteis from selected campground
    (campground.activities || []).forEach(activity => {
        const newOption = document.createElement("option");
        newOption.textContent = activity;
        newOption.value = activity;
        activityList.appendChild(newOption);
    });

    updateCampgroundDetails(campground, Number(campgroundList.value));
    displayActivities(campground);
}

function updateCampgroundDetails(campground, campgroundIndex) {
    const stopNumber = campgroundIndex + 1;
    const arrival = campground.arrival || "Not set";
    const departure = campground.departure || "Not set";
    const dateRange = `Arrive: ${arrival} - Depart: ${departure}`;

    const previewImage = document.getElementById("campsiteImagePreview");
    const previewNumber = document.getElementById("campgroundNumberPreview");
    const previewDates = document.getElementById("campgroundDatesPreview");
    const previewName = document.getElementById("campgroundNamePreview");
    const previewDetails = document.getElementById("campgroundDetailsPreview");

    const selectedImage = document.getElementById("selectedCampsiteImage");
    const selectedNumber = document.getElementById("selectedCampgroundNumber");
    const selectedDates = document.getElementById("selectedCampgroundDates");
    const selectedName = document.getElementById("selectedCampgroundName");
    const selectedDetails = document.getElementById("selectedCampgroundDetails");

    [previewImage, selectedImage].forEach(image => {
        if (!image) return;

        if (campground.image) {
            image.src = campground.image;
            image.alt = `${campground.name} campground image`;
        } else {
            image.removeAttribute("src");
            image.alt = `${campground.name} campground image unavailable`;
        }
    });

    [previewNumber, selectedNumber].forEach(element => {
        if (element) element.textContent = stopNumber;
    });

    [previewDates, selectedDates].forEach(element => {
        if (element) element.textContent = dateRange;
    });

    [previewName, selectedName].forEach(element => {
        if (element) element.textContent = campground.name;
    });

    if (selectedDetails) {
        selectedDetails.textContent = `Stay at ${campground.name}`;
    }

    if (previewDetails) {
        previewDetails.textContent = `Stay at ${campground.name}`;
    }

    const dateInput = document.getElementById("field2");
    if (dateInput) {
        dateInput.min = campground.arrival || "";
        dateInput.max = campground.departure || "";
    }
}

function addActivity() {
    if (listOfPlans.length === 0) {
        alert("Please save a trip plan first.");
        return;
    }

    const date = document.getElementById("field2").value;
    const start = document.getElementById("field3").value;
    const end = document.getElementById("field4").value;
    const activityName = activityList.value;

    if (!activityName) {
        alert("Please select an activity.");
        return;
    }

    if (date === "" || start === "" || end === "") {
        alert("Please fill in all fields.");
        return;
    }

    if (end <= start) {
        alert("End time must be after start time.");
        return;
    }

    const planIndex = Number(planList.value);
    const campgroundIndex = Number(campgroundList.value);
    const selectedPlan = listOfPlans[planIndex];
    const campground = selectedPlan.campgrounds[campgroundIndex];

    if (date < campground.arrival || date > campground.departure) {
        alert("Activity date must be within the campground stay.");
        return;
    }

    if (!Array.isArray(campground.savedActivities)) {
        campground.savedActivities = [];
    }

    campground.savedActivities = campground.savedActivities.filter(savedActivity =>
        savedActivity && (savedActivity.name || savedActivity.activityName)
    );

    campground.savedActivities.push({
        name: activityName,
        date: date,
        start: start,
        end: end
    });

    localStorage.setItem("savedTrips", JSON.stringify(listOfPlans));
    displayActivities(campground);

    document.getElementById("field2").value = "";
    document.getElementById("field3").value = "";
    document.getElementById("field4").value = "";
}

function displayActivities(campground) {
    const savedActivities = (campground.savedActivities || []).filter(savedActivity =>
        savedActivity && (savedActivity.name || savedActivity.activityName)
    );

    if (savedActivities.length === 0) {
        activityRows.innerHTML = '<tr><td colspan="4">No activities planned yet.</td></tr>';
        return;
    }

    activityRows.innerHTML = "";

    savedActivities.forEach(activity => {
        const row = document.createElement("tr");

        [
            activity.name || activity.activityName,
            activity.date || activity.startDate,
            activity.start,
            activity.end || activity.endDate
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value || "";
            row.appendChild(cell);
        });

        activityRows.appendChild(row);
    });
}