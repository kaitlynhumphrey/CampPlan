"use strict";

const planList = document.getElementById("planList");
const campgroundList = document.getElementById("campGroundSelect");
const activityList = document.getElementById("activityList");
const addActivityButton = document.getElementById("addActButton");
const activityRows = document.getElementById("activityRows");

let listOfPlans = JSON.parse(localStorage.getItem("savedTrips")) || [];

for (let i = 0; i < listOfPlans.length; i++) {
    const newOption = document.createElement("option");
    newOption.textContent = listOfPlans[i].name;
    newOption.value = i;
    planList.appendChild(newOption);
}

planList.addEventListener("change", onPlanSelect);
campgroundList.addEventListener("change", onCampgroundSelect);
addActivityButton.addEventListener("click", addActivity);

if (listOfPlans.length > 0) {
    onPlanSelect();
}

function onPlanSelect() {
    campgroundList.innerHTML = "";
    activityList.innerHTML = "";

    const selectedPlan = listOfPlans[planList.value];
    if (!selectedPlan) return;

    const campgrounds = selectedPlan.campgrounds || [];

    campgrounds.forEach((campground, index) => {
        const newOption = document.createElement("option");
        newOption.textContent = campground.name;
        newOption.value = index;
        campgroundList.appendChild(newOption);
    });

    if (campgrounds.length > 0) {
        onCampgroundSelect();
    }
}

function onCampgroundSelect() {
    activityList.innerHTML = "";

    const selectedPlan = listOfPlans[planList.value];
    if (!selectedPlan) return;

    const campground = (selectedPlan.campgrounds || [])[campgroundList.value];
    if (!campground) return;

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


//prompt user what plan this is for 
//then add the activty as a new key to the selected plan
//this fills the plan select with the current saved plans 
// let planList = document.getElementById("planList");
// let listOfPlans = JSON.parse(localStorage.getItem("savedTrips")) || [];
// let addActivityButton = document.getElementById("addActButton")

// addActivityButton.addEventListener("click", addActivity)
// planList.addEventListener("click", onPlanSelect)

// //display a list of all current plans in the plans Select tag 
// for(let i=0; i < listOfPlans.length; i++){
//     let newOption = document.createElement("option");
//     newOption.innerHTML = listOfPlans[i].name;
//     newOption.value = i
    
//     planList.appendChild(newOption);
// }

// function onPlanSelect(){
//     //make a reference to the activty select, clear it anad make a list of all of the current plans 
//     let activityList = document.getElementById("activityList");
//     activityList.innerHTML = ""
//     let listOfActivities = listOfPlans[planList.value].campgrounds;

//     //this goes through the plan object and sifts through all of it's activties
//     listOfActivities.forEach(element => {
//         element.activities.forEach(element=>{
//             let newOption = document.createElement("option")
//             newOption.innerText = element;
//             newOption.value = element;
//             activityList.appendChild(newOption);
//         })
//     });
    
// }

// //going into local storage and editing saved activies 
// function addActivity(){
//     //make a var for the all the saevd plans 
//     var listOfPlans = JSON.parse(localStorage.getItem("savedTrips")) || [];
//     //a list of all of the campground objects in saved plans 
//     var listOfActivities = listOfPlans[planList.value].campgrounds;

//     console.log(listOfPlans)


// }





// //based on the plan you choose the available activties will fill the activity select element 


// // function addActivity(plan, activity, start, end) {
// //     //instances of all of the inputs 
    
// //     // let name = document.getElementById("field1").value;
// //     // let date = document.getElementById("field2").value;
// //     // let start = document.getElementById("field3").value;
// //     // let end = document.getElementById("field4").value;

// //     //check if inouts are empty 
// //     if (name.trim() === "" || date === "" || start === "" || end === "") {
// //         alert("Please fill in all fields.");
// //         return;
// //     }

// //     //check if dates make sense 
// //     if (end <= start) {
// //         alert("End time must be after start time.");
// //         return;
// //     }

// //     //make an activty obj
// //     let activity = {
// //         name: name,
// //         date: date,
// //         start: start,
// //         end: end
// //     };

// //     //add it to the activity list 
// //     activities.push(activity);

// //     //display the activity 
// //     displayActivities();

// //     document.getElementById("field1").value = "";
// //     document.getElementById("field2").value = "";
// //     document.getElementById("field3").value = "";
// //     document.getElementById("field4").value = "";
// // }


// // function displayActivities() {
// //     let rows = document.getElementById("activityRows");

// //     rows.innerHTML = "";

// //     for (let i = 0; i < activities.length; i++) {
// //         rows.innerHTML += `
// //             <tr>
// //                 <td>${activities[i].name}</td>
// //                 <td>${activities[i].date}</td>
// //                 <td>${activities[i].start}</td>
// //                 <td>${activities[i].end}</td>
// //             </tr>
// //         `;
// //     }
// // }