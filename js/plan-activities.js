"use strict";

let activities = [];

function addActivity() {
    let name = document.getElementById("field1").value;
    let date = document.getElementById("field2").value;
    let start = document.getElementById("field3").value;
    let end = document.getElementById("field4").value;


    if (name.trim() === "" || date === "" || start === "" || end === "") {
        alert("Please fill in all fields.");
        return;
    }

    
    if (end <= start) {
        alert("End time must be after start time.");
        return;
    }

    let activity = {
        name: name,
        date: date,
        start: start,
        end: end
    };

  
    activities.push(activity);

    displayActivities();

    
    document.getElementById("field1").value = "";
    document.getElementById("field2").value = "";
    document.getElementById("field3").value = "";
    document.getElementById("field4").value = "";
}


function displayActivities() {
    let rows = document.getElementById("activityRows");

    rows.innerHTML = "";

    for (let i = 0; i < activities.length; i++) {
        rows.innerHTML += `
            <tr>
                <td>${activities[i].name}</td>
                <td>${activities[i].date}</td>
                <td>${activities[i].start}</td>
                <td>${activities[i].end}</td>
            </tr>
        `;
    }
}