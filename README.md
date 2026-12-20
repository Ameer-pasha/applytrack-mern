# ApplyTrack

ApplyTrack is a single-user job application tracker built with MongoDB, Express, React, and Node.js. It keeps application status, important dates, links, and notes together in one responsive dashboard.

## The problem it solves

When applications are spread across job boards, email, and personal notes, it is easy to lose track of follow-ups or interview dates. ApplyTrack provides one place to record opportunities and see the current state of a job search.

## Features

- Create, view, edit, and delete job applications.
- Track Applied, Assessment, Interview, Offer, and Rejected statuses.
- Search company names, filter by status, and sort by application date, company, or deadline.
- View database-backed totals for every status.
- Save application links, deadlines, interview dates, follow-up dates, and notes.
- Validate submitted data in both the browser and the API.
- Responsive dashboard, form, details dialog, loading, empty, and error states.

## Technology

- React 18 and Vite
- Node.js, Express, and JavaScript ES modules
- MongoDB and Mongoose
- Axios and Lucide React
- Node's built-in test runner for backend validation tests

## Architecture

```mermaid
flowchart LR
  Browser[React dashboard] -->|Axios REST requests| API[Express API]
  API -->|Mongoose| DB[(MongoDB applications collection)]
  API --> Health[Health endpoint]
```

The client owns presentation, form state, and user feedback. The Express server validates all incoming records, runs the application queries, and computes dashboard counts from MongoDB. No application records or statistics are hardcoded in the interface.

## Folder structure

```text
client/
  src/components/       Reusable form, table, badges, stats, details dialog
  src/services/api.js   Axios API client
  src/App.jsx           Dashboard state and page layout
  src/index.css         Responsive visual system
server/
  config/db.js          MongoDB connection
  controllers/          Request and data handling
  middleware/           Central error responses
  models/               Mongoose application schema
  routes/               REST endpoint definitions
  utils/                Input validation and tests
  server.js             Express entry point
```

## Data model

MongoDB collection: `applications`. Each record has `company`, `role`, `status`, `applicationDate`, optional `jobLink`, `deadline`, `interviewDate`, `followUpDate`, and `notes`. Mongoose maintains `createdAt` and `updatedAt` timestamps.

## REST API

Base URL: `http://localhost:5000/api`

| Method | Path | Description |
| --- | --- | --- |
| GET | `/health` | API and database connection status |
| GET | `/applications` | List, search, filter, and sort applications |
| POST | `/applications` | Create an application (201) |
| GET | `/applications/stats` | Database-derived total and status counts |
| GET | `/applications/:id` | Fetch one application |
| PUT | `/applications/:id` | Update an application |
| DELETE | `/applications/:id` | Delete an application |

List query parameters: `search`, `status`, `sortBy` (`applicationDate`, `company`, `deadline`), and `order` (`asc`, `desc`). Success responses use `{ success: true, data }`; errors return `{ success: false, message, errors? }`.

## Setup

Prerequisites: Node.js 20.19 or newer, npm, and MongoDB Atlas or a local MongoDB server.

1. Copy `server/.env.example` to `server/.env`. For local MongoDB Compass connected to `localhost:27017`, set `MONGO_URI=mongodb://127.0.0.1:27017/applytrack`. For Atlas, use your private cluster URI. Keep `.env` out of Git.
2. Optionally copy `client/.env.example` to `client/.env` and set `VITE_API_URL` if the API is not at `http://localhost:5000/api`.
3. From the project root, install dependencies and start both apps:

   ```sh
   npm install
   npm run dev
   ```

4. Open the Vite URL printed in the terminal (usually `http://localhost:5173`). The API runs at `http://localhost:5000`.

The API can start without `MONGO_URI` to report health, but application endpoints return `503` until MongoDB is configured and connected. A valid Atlas setup requires a database user and network access for your development machine.

## Testing

Run the backend validator and schema checks with `npm --workspace server test`. Build the frontend with `npm run build`. The manual API checks below can be run in Postman after the server and MongoDB are connected.

1. `GET /api/health` should return `success: true` and `database: "connected"`.
2. `POST /api/applications` with JSON such as `{"company":"Example Co","role":"Software Intern","status":"Applied","applicationDate":"2026-12-18"}` should return `201`.
3. Fetch the list, open its returned `_id`, update the status, check `/api/applications/stats`, then delete the record.
4. Check invalid input (`status: "Pending"`, an invalid URL, or missing company) and an invalid ID; the API should return a useful `400` response.
5. In the browser, create, edit, view, search, filter, sort, and delete a record. Confirm the dashboard counts change after each write.

In the implementation environment, `npm test` passed all 9 validation and schema checks, `npm run build` completed, and `npm audit --omit=dev` reported 0 vulnerabilities. In the local VS Code run, MongoDB connected to `applytrack` and `/api/health` returned `database: "connected"`. The live dashboard was used to create and update an application and to check search, status filtering, and details. The delete workflow has not been end-to-end verified.

## Screenshots

The screenshot shows the live dashboard overview. Application rows are below the captured area to keep local application details private.

![ApplyTrack dashboard overview](client/public/screenshots/dashboard.png)

## AI development experience

Code0 supported three development activities. I checked its findings against the source and test files, and ran tests and the production build independently.

1. **Architecture and CRUD review:** Code0 traced the React form → Express controller → Mongoose flow and identified the database URI needed for live use. I checked the named files and confirmed the connection setup.
2. **Test coverage review:** Code0 mapped the existing validator and schema cases and pointed out missing invalid-date and FTP-link checks. I compared those suggestions with both test files.
3. **Validation test suggestions:** Code0 proposed the two focused test cases. It could not save them because it did not recognize this workspace as a repository, so I applied the tests manually and ran `npm test` (9 passed) and `npm run build` (passed).

The full prompts and outcomes are in [development-log.md](development-log.md). Review and understand the code before presenting it as your own work.

## Limitations and future improvements

- This assessment build has no authentication or user separation. Run it locally or deploy only behind suitable access controls.
- Live database behavior requires the owner to configure a private MongoDB connection string.
- Calendar and notification integrations, pagination, authentication, and deployment are outside the current assessment scope.

Possible next steps include automated API integration tests against a disposable database, pagination for larger datasets, and optional authentication if the app becomes multi-user.
