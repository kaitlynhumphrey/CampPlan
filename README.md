# CampPlan
A camping trip planner utilizing the BC Parks API.

## File Structure
- html files stored in root directory
- css/ -> contains stylesheets
- js/ -> contains javascript files
- images/ -> contains images
- videos/ -> contains videos

## CSS
Anything used on two or more pages goes in ```general.css```. Everything else goes in ```css/page-name.css```. Colours, spacing dimensions, etc. come from ```variables.css```.

Try to organize rules together by their role. For example, you should style a form and its inputs next to each other. Indicate the start of a new section with a comment.

## How to Run Locally

1. Clone or download the CampPlan repository.
2. Open the project folder in Visual Studio Code.
3. Open `index.html` using Live Server.
4. Use the navigation menu to access the different planning features.

An internet connection is required to retrieve campground information from the BC Parks API.

## Features

- Search and filter campgrounds in British Columbia.
- Create camping trips with multiple campground stops.
- Schedule activities during campground stays.
- Save, edit and delete camping plans.
- View a live countdown until a camping trip begins.
- Access the website on desktop, tablet and mobile devices.

## Known Limitations

- The website only includes campgrounds in British Columbia.
- Saved plans are stored locally in the user's browser.
- The website does not support campground reservations or real-time availability.
- An internet connection is required to access campground data.

## Future Enhancements

- User accounts and cloud storage.
- Campground reservation integration.
- Weather information for camping destinations.
- Sharing camping itineraries with other users.