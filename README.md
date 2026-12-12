# SHIFA (شفا)

<p align="center"><kbd><strong>React 19.3.1</strong></kbd> · <kbd><strong>Vite 8.3.8</strong></kbd> · <kbd><strong>React Router 7.18.6</strong></kbd> · <kbd><strong>Bootstrap 5.3.9</strong></kbd> · <kbd><strong>Bootstrap Icons 1.13.2</strong></kbd></p>

<p align="center"><strong>A role-based healthcare portal connecting patients, doctors, and administrators in one clear digital experience.</strong></p>

## Table of Contents

- [Project Overview](#project-overview)
  - [The Problem](#the-problem)
  - [Our Solution](#our-solution)
- [Project Objectives](#project-objectives)
- [Key Features](#key-features)
- [User Roles](#user-roles)
- [Technologies and Tools](#technologies-and-tools)
- [Project Structure](#project-structure)
- [Application Workflow](#application-workflow)
- [Installation and Setup](#installation-and-setup)
- [Running the Project](#running-the-project)
- [Future Improvements](#future-improvements)
- [Acknowledgments](#acknowledgments)

## Project Overview

SHIFA (شفا) is a healthcare portal that brings patient-facing health sections, doctor workflows, and administrative views into a shared role-based application. Its interface groups related tasks by user role, supports Arabic and English, and adapts layout direction and appearance to the selected language and theme.

### The Problem

Healthcare journeys involve several people and types of information. When appointment access, patient records, clinical work, and service administration are spread across separate interfaces, it can be harder for users to find the information relevant to their role.

### Our Solution

SHIFA organizes these experiences into dedicated Patient, Doctor, and Admin workspaces. Public pages guide users into the appropriate workspace, while shared navigation and reusable interface components provide a consistent experience across the application.

## Project Objectives

- Bring Patient, Doctor, and Admin workspaces together under one application.
- Organize healthcare and administration sections around each role.
- Make the main areas easy to find through clear navigation and page structure.
- Support Arabic and English interface text with right-to-left and left-to-right layouts.
- Provide light and dark display themes.
- Use shared React components and role-specific route groups to structure the interface.

## Key Features

### Public Experience

- Landing page with project introduction, feature highlights, and expandable FAQ items.
- Role selection for Patient, Doctor, and Admin.
- Role-specific login screens.
- Patient registration form with required-field, password-length, and password-match validation.
- Forgot-password page with confirmation feedback.
- Language and theme controls.

### Patient Workspace

The Patient route group includes the following pages and shared screens:

- Dashboard and health overview.
- Appointments and appointment booking.
- Medical history.
- Doctors.
- FHIR record section.
- Lab results and medications.
- Notifications and profile.
- Shared Messages and AI Assistant screens.

### Doctor Workspace

- Dashboard with summary cards, appointment overview, and quick links.
- Appointment list with search, filtering, and status controls.
- Patient list with search and status filtering, plus patient detail views.
- Patient details organized into overview, medical history, and visits.
- Clinical notes with search and add, edit, and delete interactions.
- Prescriptions and lab results with search, filters, and record management interactions.
- FHIR-style records with resource filtering and a details view.
- Notifications with filtering, read-state controls, and removal actions.
- Profile editing and password form.
- Shared Messages and AI Assistant screens.

### Admin Workspace

- Dashboard with platform summary cards, shortcuts, and activity summary.
- Patient, doctor, appointment, users/roles, and activity-log sections with searchable tables.
- Statistics page with summary indicators.
- Settings page with configurable interface controls.

### Shared Interface

- Role-based dashboard layout and navigation.
- Reusable page headers, cards, status labels, tables, and dialogs.
- Translation dictionaries and language context for Arabic and English.
- Right-to-left and left-to-right layout direction.
- Theme context for light and dark appearance.

## User Roles

| Role | Workspace |
| --- | --- |
| **Patient** | Health overview, appointment and booking pages, medical history, doctors, FHIR, lab results, medications, notifications, profile, Messages, and AI Assistant. |
| **Doctor** | Appointment and patient workflows, patient details, clinical notes, prescriptions, lab results, FHIR-style records, notifications, profile, Messages, and AI Assistant. |
| **Admin** | Platform dashboard, patient and doctor sections, appointments, users and roles, statistics, activity log, and settings. |

Role-specific route groups and the shared dashboard layout organize access and navigation for each workspace.

## Technologies and Tools

Dependency versions below reflect the project lockfile.

| Category | Technology | Version | Use |
| --- | --- | ---: | --- |
| UI library | React | 19.3.1 | Component-based interface |
| DOM rendering | React DOM | 19.3.1 | Mounts the React application |
| Routing | React Router DOM | 7.18.6 | Public routes and role-specific workspaces |
| CSS framework | Bootstrap | 5.3.9 | Layout, responsive utilities, and interface styling |
| Icons | Bootstrap Icons | 1.13.2 | Interface icons |
| Build tool | Vite | 8.3.8 | Development server and production builds |
| React integration | Vite React plugin | 6.3.0 | React support in Vite |
| Linting | Oxlint | 1.94.0 | JavaScript and JSX linting |
| Language | JavaScript with ES modules | — | Application source |
| Typography | Google Fonts: Cairo | — | Arabic and interface text |

## Project Structure

~~~text
.
├── public/                 Static public assets
├── src/
│   ├── assets/             Imported assets
│   ├── components/         Shared interface components
│   ├── context/            Session, language, and theme contexts
│   ├── data/               Application data
│   ├── i18n/               Translation dictionaries
│   ├── layouts/            Shared dashboard layout
│   ├── pages/
│   │   ├── admin/          Admin workspace pages
│   │   ├── doctor/         Doctor workspace pages
│   │   ├── patient/        Patient workspace pages
│   │   ├── public/         Landing and account pages
│   │   └── shared/         Screens shared between roles
│   ├── routes/             Role-specific route definitions
│   ├── services/           Request utilities
│   ├── styles/             Global and page stylesheets
│   ├── utils/              Shared utility functions
│   ├── App.jsx             Route composition
│   └── main.jsx            Application entry point and providers
├── index.html              HTML entry document
├── package.json            Scripts and dependency declarations
├── package-lock.json       Locked dependency versions
└── vite.config.js          Vite configuration
~~~

## Application Workflow

### Public Entry

1. Open the landing page.
2. Choose Patient, Doctor, or Admin from Role Selection.
3. Continue to the role-specific login page or choose patient registration.
4. Use the language and theme controls to customize the interface.

### Patient Journey

1. Enter the Patient workspace.
2. Navigate through the health overview, appointments, booking, medical history, doctor, FHIR, lab result, medication, notification, and profile sections.
3. Open Messages or the AI Assistant from the shared navigation.

### Doctor Journey

1. Open the Doctor dashboard to review summary cards and appointment information.
2. Search or filter appointments and patients, then open a patient detail view.
3. Use the clinical notes, prescriptions, lab results, and FHIR sections.
4. Review notifications and profile information.
5. Open Messages or the AI Assistant from the shared navigation.

### Admin Journey

1. Open the Admin dashboard for platform summaries and navigation shortcuts.
2. Browse the patient, doctor, appointment, and users/roles sections.
3. Review statistics and activity information, and open Settings.

## Installation and Setup

### Requirements

- Node.js version <code>^20.19.0</code> or <code>&gt;=22.12.0</code>, as required by the installed Vite version.
- npm.
- Git, if cloning the repository.

### Clone and Install

~~~bash
git clone https://github.com/myrw7447-beep/Team1_ITC_MIN5_SWD2_S1_DEPI_Graduation_Project.git
cd Team1_ITC_MIN5_SWD2_S1_DEPI_Graduation_Project
npm ci
~~~

## Running the Project

Start the local development server:

~~~bash
npm run dev
~~~

Vite prints the local address in the terminal. Open that address in a browser to use SHIFA.

### Available Commands

| Command | Purpose |
| --- | --- |
| <code>npm run dev</code> | Start the development server |
| <code>npm run build</code> | Create a production build in <code>dist/</code> |
| <code>npm run preview</code> | Preview the production build locally |
| <code>npm run lint</code> | Run Oxlint |

On Windows PowerShell installations where the <code>npm.ps1</code> script is blocked by execution policy, use <code>npm.cmd</code> in place of <code>npm</code>.

## Future Improvements

Potential future improvements may include expanded accessibility validation, automated coverage for key user journeys, and continued refinement of responsive behavior and reporting.

## Acknowledgments

SHIFA uses React, React DOM, React Router, Bootstrap, Bootstrap Icons, Vite, and Oxlint. See the package manifest and lockfile for the complete dependency list.

## Run with the real backend
```bash
cd ehr-backend && cp .env.example .env   # set MONGO_URI + JWT_SECRET
npm install && npm run seed && npm start # API on :5000, Swagger on /api-docs
cd .. && cp .env.example .env && npm install && npm run dev
```
Demo accounts (password `Demo@1234`): admin@ehr.demo, doctor@ehr.demo, doctor2@ehr.demo, patient@ehr.demo, patient2@ehr.demo.
Or everything in Docker: `docker compose up --build` then `docker compose --profile tools run --rm seed` (frontend :8080).

## AI assistant
`POST /api/v1/assistant/chat` calls the model **from the server** (the key never reaches the browser). Set `GEMINI_API_KEY` (a free Google Gemini key from aistudio.google.com/apikey, optionally `GEMINI_MODEL`) **or** `ANTHROPIC_API_KEY` (and optionally `ANTHROPIC_MODEL`) in `ehr-backend/.env` or in the host's environment variables. Gemini is used first when both are set. Without a key the page shows "not configured".

## Deploy everything on Vercel (two projects from the same repo) + MongoDB Atlas
Vercel runs the Express API as a serverless function (`ehr-backend/api/index.js` + `ehr-backend/vercel.json`), so both parts can live on Vercel.
1. **MongoDB Atlas** (free): create a cluster, a database user, and allow network access `0.0.0.0/0`. Copy the connection string.
2. **Backend project:** Vercel -> Add New Project -> import the repo -> *Root Directory* = `ehr-backend` (framework: Other).
   Environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET` (32+ random chars), `CLIENT_URL=https://<frontend>.vercel.app`, `ANTHROPIC_API_KEY` (for the assistant).
   Deploy, then open `https://<backend>.vercel.app/api-docs` to check it.
3. **Seed the demo data once** from your machine: `cd ehr-backend && MONGO_URI="<atlas uri>" JWT_SECRET=<32+ chars> npm run seed`.
4. **Frontend project:** import the same repo again, *Root Directory* = `.` (framework: Vite), env `VITE_API_URL=https://<backend>.vercel.app/api/v1`. `vercel.json` already handles page refresh in React Router.
5. If you change a domain, update `CLIENT_URL` (CORS) and redeploy the backend.
Notes: serverless means no always-on process (rate limiting is per instance) - fine for a demo. Do not run `npm run seed` against a database that holds real data: it wipes it.

## Demo data (`npm run seed` in `ehr-backend`)

Wipes the database and creates 1 admin, **30 doctors** (10 specialties x 3) and **100 patients**, each patient linked to 3 doctors and with lab results, medications, appointments, notes and some messages. Password for every account: `Demo@1234`.

- Admin: `admin@ehr.demo`
- Doctors: `doctor@ehr.demo`, `doctor2@ehr.demo`, `doctor3@ehr.demo` ... `doctor30@ehr.demo`
- Patients: `patient@ehr.demo`, `patient2@ehr.demo`, `patient3@ehr.demo` ... `patient100@ehr.demo`

A patient can book with **any** active doctor (Doctors page -> "All doctors", or the booking window: specialty, then doctor). Booking links that doctor to the patient, so the doctor can then open the file and message the patient.

