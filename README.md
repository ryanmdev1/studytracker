# StudyTrack

StudyTrack is a student-focused deadline and study planning application. The current version is a frontend prototype that lets a user log in, manage courses, track assignments, and plan study sessions from a single dashboard. The app is built as a browser-based UI with HTML, CSS, and JavaScript, and it includes Playwright tests for the main user flows. 

## What has been built so far

The current project includes a branded login screen, a main dashboard layout, sidebar navigation, and page sections for Dashboard, Courses, Assignments, Study Planner, Reports, and Settings. The interface uses the StudyTrack logo and a dark themed design. Reports and Settings are present as early-stage pages, while the main implemented functionality is centered on login, course management, assignment tracking, and study session planning.

### Authentication

Users can log in with a temporary demo account, and the app also supports basic account creation in the frontend. Login state and temporary user data are stored in `localStorage`. This is only a prototype implementation and is not secure yet because it does not use a real backend or encrypted passwords. The current demo login is:

- Email: `demo@studytrack.com`
- Password: `studytrack`

The app also supports logout and returns the user to the authentication screen. 
### Dashboard

The dashboard currently shows:

- Upcoming assignments due in the next 7 days
- Overdue assignments
- Reminders for work due in the next 24 hours
- A calendar view powered by FullCalendar
- Calendar filters for assignments and study sessions

Assignments and study sessions appear on the dashboard calendar, and clicking an event opens that item for editing.

### Courses

Users can add and edit courses. Each course currently stores:

- Course name
- Instructor
- Term

Added courses are displayed in the Courses table and are also used as selectable options when creating assignments and study sessions. 

### Assignments

Users can add and edit assignments after at least one course has been created. Each assignment currently includes:

- Title
- Linked course
- Due date
- Due time
- Priority
- Status
- Estimated hours

Assignments are shown in a table, sorted by due date. Priority is visually highlighted with color coding, and high-priority work is emphasized in the interface. Assignments also feed the dashboard lists and calendar. If no courses exist yet, the app prevents assignment creation and prompts the user to add a course first.

### Study Planner

Users can create and edit study sessions. Each session currently supports:

- Session title
- Optional linked course
- Date
- Start time
- Duration
- Session type
- Notes

Study sessions are listed in the planner and placed on the dashboard calendar. Sessions can also be marked complete from the planner list. 

### Reports and Settings

The project includes placeholder pages for Reports and Settings. At the moment:

- Reports lists future ideas such as overdue assignments by course, hours studied per week, and at-risk assignments.
- Settings includes a simple UI for display name and default reminder hours.

These sections are present in the interface but are not fully connected to backend logic yet.

## Current tech stack

- HTML
- CSS
- JavaScript
- FullCalendar
- Playwright for automated UI testing
- `http-server` for local serving during development

The current `package.json` includes Playwright and `http-server` as development dependencies, and the test script runs Playwright. 

## Automated tests already created

The project already includes Playwright tests for the main flows that have been built so far.

Covered behavior includes:

- Login page loads correctly
- Valid login works
- Invalid login shows an error
- Logout works
- Navigation to Courses, Assignments, and Study Planner works
- Adding a course works
- Adding an assignment after creating a course works
- Adding a study session works
- Assignment creation is blocked when no course exists yet

This gives the current frontend prototype a solid starting test suite for the implemented user flows. 

## Running the project locally

Start the backend from the **backend** folder:

```bash
mvnw.cmd spring-boot:run
```

Start a local server from the **frontend** folder:

```bash
npm install
npx http-server .
```
**_Navigate to the IP address printed in frontend terminal to access the site._**



_(Optional)_ Run the Playwright tests:

```bash
npm test
```

## Project status

StudyTrack is currently a frontend prototype and UI skeleton with working interactive flows for authentication, courses, assignments, and study sessions. It does not yet have a connected Java/PostgreSQL backend, persistent database storage, or production-ready authentication. Those pieces are still planned for later phases. fileciteturn1file2L1-L5

## Planned next steps

The most natural next additions for the project are:

- Connect the frontend to a real backend
- Replace temporary `localStorage` user handling with secure authentication
- Store courses, assignments, and sessions in PostgreSQL
- Implement real report generation
- Make Settings save actual user preferences
- Add search, filtering, and sorting behavior to match the current UI controls
- Expand test coverage for editing flows and registration

## Repository files currently in this version

- `index.html` for the app structure and page layout
- `styles.css` for the StudyTrack theme and UI styling
- `app.js` for login, navigation, forms, dashboard logic, and temporary frontend data handling
- `app.spec.js` for authenticated app flow tests
- `login.spec.js` for login screen tests
- `package.json` and `package-lock.json` for project dependencies
- `playwright.config.js` for Playwright configuration

