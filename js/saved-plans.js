"use strict";

let savedTrips = JSON.parse(localStorage.getItem("savedTrips")) || [];
let savedPlansSection = document.getElementById("savedPlans");

function renderSavedTrips() {
    savedPlansSection.innerHTML = "";

    if (savedTrips.length === 0) {
        savedPlansSection.innerHTML = "<p>You have no saved plans yet.</p>";
        return;
    }

    for (let i = 0; i < savedTrips.length; i++) {
        let trip = savedTrips[i];

        let tripHTML = `
            <article class="saved-trip">
                <h3>${trip.name}</h3>
                <p>${trip.startDate} - ${trip.endDate}</p>
                <p class="trip-countdown" id="countdown-${i}"></p>

                <button type="button" class="edit-plan-btn"
                    onclick="editPlan(${i})">
                    Edit Plan
                </button>

                <button type="button" class="delete-plan-btn"
                    onclick="deletePlan(${i})">
                    Delete Plan
                </button>
        `;

        for (let j = 0; j < (trip.campgrounds || []).length; j++) {
            let campground = trip.campgrounds[j];

            tripHTML += `
                <h4>Campground: ${campground.name}</h4>
                <img class="campground-image"
                    src="${campground.image}"
                    alt="${campground.name}">

                <p>Arrive: ${campground.arrival}</p>
                <p>Depart: ${campground.departure}</p>

                <table>
                    <caption>Planned Activities</caption>
                    <tr>
                        <th>Activity</th>
                        <th>Date</th>
                        <th>Start</th>
                        <th>End</th>
                    </tr>
            `;

            let activities = (campground.savedActivities || []).filter(
                activity => activity && (activity.name || activity.activityName)
            );

            if (activities.length === 0) {
                tripHTML += `
                    <tr>
                        <td colspan="4">No activities planned yet.</td>
                    </tr>
                `;
            }

            for (let k = 0; k < activities.length; k++) {
                let activity = activities[k];

                tripHTML += `
                    <tr>
                        <td>${activity.name || activity.activityName}</td>
                        <td>${activity.date || activity.startDate || ""}</td>
                        <td>${activity.start || ""}</td>
                        <td>${activity.end || activity.endDate || ""}</td>
                    </tr>
                `;
            }

            tripHTML += `</table>`;
        }

        tripHTML += `</article>`;

        savedPlansSection.innerHTML += tripHTML;
    }
}

// Delete an individual saved plan
function deletePlan(index) {
    if (confirm("Are you sure you want to delete this plan?")) {
        savedTrips.splice(index, 1);

        localStorage.setItem("savedTrips", JSON.stringify(savedTrips));

        renderSavedTrips();
    }
}

// Delete all saved plans
function clearAllPlans() {
    if (savedTrips.length === 0) {
        alert("There are no saved plans to clear.");
        return;
    }

    if (confirm("Are you sure you want to delete all saved plans?")) {
        localStorage.removeItem("savedTrips");

        savedTrips = [];
        renderSavedTrips();
    }
}

// Open a saved plan for editing
function editPlan(index) {
    localStorage.setItem("editingTripIndex", index);

    window.location.href = "trip-planner.html";
}


function updateCountdown() {
    let now = new Date();

    for (let i = 0; i < savedTrips.length; i++) {
        let trip = savedTrips[i];
        let start = new Date(trip.startDate + "T00:00:00");
        let end = new Date(trip.endDate + "T23:59:59");

        let countdown = document.getElementById("countdown-" + i);
        let difference = start - now;

        if (now > end) {
            countdown.textContent = "This trip has ended.";
        } else if (difference <= 0) {
            countdown.textContent = "Your camping trip has started!";
        } else {
            let days = Math.floor(difference / (1000 * 60 * 60 * 24));
            let hours = Math.floor(difference / (1000 * 60 * 60)) % 24;
            let minutes = Math.floor(difference / (1000 * 60)) % 60;
            let seconds = Math.floor(difference / 1000) % 60;

            countdown.textContent = "Trip starts in: " +
                days + "d " + hours + "h " +
                minutes + "m " + seconds + "s";
        }
    }
}

renderSavedTrips();
updateCountdown();

setInterval(updateCountdown, 1000);