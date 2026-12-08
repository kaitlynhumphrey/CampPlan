"use strict";
//prompt user what plan this is for 
//then add the activty as a new key to the selected plan

let activities = [];

//this fills the plan select with the current saved plans 
let planList = document.getElementById("planList");
let listOfPlans = JSON.parse(localStorage.getItem("savedTrips")) || [];

//display a list of all current plans in the plans Select tag 
for(let i=0; i < listOfPlans.length; i++){
    let newOption = document.createElement("option");
    newOption.innerHTML = listOfPlans[i].name;
    newOption.value = i
    
    planList.appendChild(newOption);
}

function onPlanSelect(){
    //make a reference to the activty select, clear it anad make a list of all of the current plans 
    let activityList = document.getElementById("activityList");
    activityList.innerHTML = ""
    let listOfActivities = listOfPlans[planList.value].campgrounds;

    //this goes through the plan object and sifts through all of it's activties
    listOfActivities.forEach(element => {
        element.activities.forEach(element=>{
            let newOption = document.createElement("option")
            newOption.innerText = element;
            newOption.value = element;
            activityList.appendChild(newOption)
        })
    });
    
}

planList.addEventListener("click", onPlanSelect)

//based on the plan you choose the available activties will fill the activity select element 


// function addActivity(plan, activity, start, end) {
//     //instances of all of the inputs 
    
//     // let name = document.getElementById("field1").value;
//     // let date = document.getElementById("field2").value;
//     // let start = document.getElementById("field3").value;
//     // let end = document.getElementById("field4").value;

//     //check if inouts are empty 
//     if (name.trim() === "" || date === "" || start === "" || end === "") {
//         alert("Please fill in all fields.");
//         return;
//     }

//     //check if dates make sense 
//     if (end <= start) {
//         alert("End time must be after start time.");
//         return;
//     }

//     //make an activty obj
//     let activity = {
//         name: name,
//         date: date,
//         start: start,
//         end: end
//     };

//     //add it to the activity list 
//     activities.push(activity);

//     //display the activity 
//     displayActivities();

//     document.getElementById("field1").value = "";
//     document.getElementById("field2").value = "";
//     document.getElementById("field3").value = "";
//     document.getElementById("field4").value = "";
// }


// function displayActivities() {
//     let rows = document.getElementById("activityRows");

//     rows.innerHTML = "";

//     for (let i = 0; i < activities.length; i++) {
//         rows.innerHTML += `
//             <tr>
//                 <td>${activities[i].name}</td>
//                 <td>${activities[i].date}</td>
//                 <td>${activities[i].start}</td>
//                 <td>${activities[i].end}</td>
//             </tr>
//         `;
//     }
// }