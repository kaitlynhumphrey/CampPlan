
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
                <button type="button">Edit Plan</button>
                <button type="button" class="remove-plan" data-plan-index="${i}">Remove Plan</button>
        `;

        for (let j = 0; j < (trip.campgrounds || []).length; j++) {
            let campground = trip.campgrounds[j];

            tripHTML += `
                <h4>Campground: ${campground.name}</h4>
                <img class="campground-image" src="${campground.image}" alt="${campground.name}">
                <p>Arrive: ${campground.arrival}</p>
                <p>Depart: ${campground.departure}</p>

                

                <h4>Planned Activities</h4>

                <table>
                    <tr>
                        <th>Activity</th>
                        <th>Date</th>
                        <th>Start</th>
                        <th>End</th>
                    </tr>
            `;
            // Display a message if there are no planned activities
        if (!campground.savedActivities || campground.savedActivities.length === 0) {
            tripHTML += `
                <tr>
                    <td colspan="4">No activities planned yet.</td>
                </tr>
            `;
        }
            for (let k = 0; k < (campground.savedActivities || []).length; k++) {
                let activity = campground.savedActivities[k];

                tripHTML += `
                    <tr>
                        <td>${activity.name}</td>
                        <td>${activity.date}</td>
                        <td>${activity.start}</td>
                        <td>${activity.end}</td>
                    </tr>
                `;
            }

            tripHTML += `</table>`;

        }

        tripHTML += `</article>`;

        savedPlansSection.innerHTML += tripHTML;
    }
}

savedPlansSection.addEventListener("click", function (event) {
    let removeButton = event.target.closest(".remove-plan");
    if (!removeButton) {
        return;
    }

    let planIndex = Number(removeButton.dataset.planIndex);
    savedTrips.splice(planIndex, 1);
    localStorage.setItem("savedTrips", JSON.stringify(savedTrips));
    alert("Plan removed successfully.");
    renderSavedTrips();
});

renderSavedTrips();
