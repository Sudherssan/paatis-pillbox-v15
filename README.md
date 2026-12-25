# Paati's Pillbox

**An AI-assisted, multilingual medication reminder and family-care platform designed to make medication routines easier for older adults and more manageable for caregivers.**

Paati's Pillbox is a web application with separate patient and caregiver experiences. It explores accessible medication reminders, prescription assistance, multilingual audio, and a backend foundation for authenticated patient-caregiver workflows.

> **Project status:** This repository contains a working demonstration and backend integration components at different stages of completion. Some screens still use demo accounts and browser-local data. Read [Integration status and limitations](#integration-status-and-limitations) before evaluating or deploying the application.

## At a glance

- **Patient experience:** View medication schedules and interact with dose reminders through a simplified interface.
- **Caregiver experience:** Review patient-related information through a dedicated dashboard.
- **Prescription assistance:** Browser-side OCR is available in the prescription workflow; a separate authenticated backend OCR endpoint is also present.
- **Multilingual voice assistance:** On-demand ElevenLabs text-to-speech reminders are supported through a secure server-side integration, with Tamil and English voice paths.
- **Installable web experience:** The frontend includes Progressive Web App (PWA) functionality.

## The problem

Medication routines can be difficult to manage when instructions are text-heavy, schedules are complex, or a patient needs support from a family caregiver. Paati's Pillbox explores a more accessible approach: a patient-facing interface for medication routines, with a caregiver-facing view to support family coordination.

The application is a software demonstration, not a medical device or a replacement for a clinician, pharmacist, or verified prescription.

## Key capabilities

| Area | What the project includes |
|---|---|
| Patient dashboard | Patient-oriented medication and dose views |
| Caregiver dashboard | Caregiver-oriented patient management views |
| Medication scheduling | Schedule engine and foreground dose processing |
| Prescription assistance | Browser-side Tesseract OCR; separate Gemini-powered backend OCR route |
| Voice reminders | On-demand ElevenLabs text-to-speech audio through a server-side integration |
| Language support | Tamil and English voice-reminder paths |
| Authentication foundation | Demo authentication and an optional backend/Supabase authentication path |
| Backend APIs | Express routes for authentication, patients, medicines, doses and OCR |
| PWA | Installability and service-worker-related functionality |

Feature availability depends on the selected mode and configuration. See [Integration status and limitations](#integration-status-and-limitations).

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16, React, TypeScript |
| Styling and UI | Tailwind CSS, Lucide React |
| Backend | Node.js, Express, TypeScript |
| Database and authentication foundation | Supabase Auth and PostgreSQL |
| OCR | Tesseract.js in the browser; Gemini-powered backend endpoint |
| Voice | ElevenLabs Text-to-Speech API; browser speech capabilities |
| Application delivery | Progressive Web App (PWA) |

## ElevenLabs Voice Integration

Paati's Pillbox uses **ElevenLabs Text-to-Speech** to generate audio reminders for patients.

- Supports Tamil and English voice paths.
- Generates audio on demand through a server-side integration.
- The patient interface can play the generated audio while the application is in use.
- The ElevenLabs API key is kept on the server and is not exposed to the browser.
- Voice generation requires valid ElevenLabs service configuration.

The voice feature is intended to make medication reminders more accessible, particularly for older adults who may find text-based instructions difficult to follow.

**Note:** Voice playback is on demand. It does not guarantee scheduled background notifications when the application or browser is closed.

## Architecture overview

The frontend and backend are maintained in one repository but run as separate applications. The frontend can run in demo mode independently. Configured backend features communicate with the Express API; voice requests also use a same-origin Next.js API route.

```mermaid
flowchart TD
    U[Patient or caregiver] --> FE[Next.js frontend]
    FE --> DEMO[Demo mode and browser-local data]
    FE --> PROXY[Next.js voice API route]
    PROXY --> VOICE[ElevenLabs voice service]
    FE --> API[Express API]
    API --> AUTH[Supabase Auth]
    API --> DB[Supabase PostgreSQL]
    API --> GEMINI[Gemini OCR service]
    FE --> OCRC[Browser-side Tesseract OCR]
    FE --> BROWSER[Browser speech playback]
```

The diagram shows the available components and intended integration paths; it does not imply that every screen currently uses the backend. In particular, demo-mode data remains browser-local, and full cross-device synchronization is not yet established.

## Repository structure

```text
paatis-pillbox-v15/
├── frontend/                 # Next.js application
├── backend/                  # Express API and OCR routes
├── docs/                     # Architecture, deployment and testing documentation
│   └── history/              # Historical version and integration notes
├── .gitignore
└── README.md
```

Each application has its own dependencies and environment configuration.

## Getting started

### Prerequisites

- Node.js **20.9 or later** (Node.js 22 LTS is a suitable choice).
- npm.
- For backend-connected features: configured Supabase and AI-service credentials.

### 1. Clone the repository

```bash
git clone https://github.com/Sudherssan/paatis-pillbox-v15.git
cd paatis-pillbox-v15
```

### 2. Install dependencies

From the repository root:

```bash
npm --prefix frontend install
npm --prefix backend install
```

### 3. Configure the frontend

Create the local frontend environment file:

**Windows PowerShell**

```powershell
Copy-Item frontend/.env.example frontend/.env.local
```

**macOS / Linux**

```bash
cp frontend/.env.example frontend/.env.local
```

Set only the values required for the mode you intend to run. For backend mode, configure the backend URL and authentication-mode variables described in the frontend environment template. Do not add private API keys to variables exposed to the browser (including variables prefixed with `NEXT_PUBLIC_`).

### 4. Run the frontend

```bash
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The frontend can be explored in demo mode without running the backend. Backend-dependent features require the relevant services and credentials.

### 5. Configure and run the backend (optional)

In a second terminal:

**Windows PowerShell**

```powershell
Copy-Item backend/.env.example backend/.env
Set-Location backend
npm install
npm run dev
```

**macOS / Linux**

```bash
cp backend/.env.example backend/.env
cd backend
npm install
npm run dev
```

Populate the backend environment file with the required Supabase and AI-service configuration. Keep real credentials in local environment files or your hosting provider's secret manager; never commit them.

The backend health endpoint is available at:

`http://localhost:5000/api/health`

### 6. Database setup for backend mode

Review the SQL schema and migrations in `backend/supabase/`. Apply the required schema and migrations to your Supabase project before testing protected backend workflows. Backend endpoints that require authentication expect a valid Supabase access token.

For exact route details and backend smoke tests, see [Backend API reference](backend/API-REFERENCE.md), where available in this repository.

## Authentication and data modes

The application has two distinct paths:

- **Demo mode:** Intended for walkthroughs and UI evaluation. Demo data is stored in browser-local storage and is specific to that browser/device.
- **Backend mode:** An optional authentication path uses the Express API and Supabase Auth. The backend also provides protected data endpoints. Some frontend read flows can use backend data when backend mode is configured.

A demo login is not a Supabase session and cannot be used to authorize protected backend endpoints.

## Integration status and limitations

The following distinctions are important when evaluating the project:

| Capability | Current status |
|---|---|
| Frontend demo experience | Available; demo data remains browser-local |
| Backend API | Express routes are present for authentication, patients, medicines, doses, dashboard data and OCR |
| Supabase authentication | Backend authentication path is implemented; requires valid project configuration and accounts |
| Frontend/backend data integration | Partial; backend read integration exists for selected flows, but not every dashboard operation has been migrated |
| Cross-device synchronization | **Not complete.** Browser-local demo data does not sync between devices |
| Browser-side prescription OCR | Present in the prescription workflow; results must be checked against the original prescription |
| Backend OCR | Gemini-powered endpoint is present; requires a valid Supabase-authenticated request and configured Gemini credentials |
| Voice reminders | On-demand ElevenLabs audio generation and playback while the application is in use; requires valid service configuration |
| Background notifications | Not guaranteed when the browser or application is closed; foreground schedule processing is not a substitute for a hosted push-notification system |

### Important notes

- The Settings connection check verifies backend reachability; it does not prove that all medication records or dose confirmations synchronize.
- Full caregiver/patient synchronization requires the relevant frontend screens to use authenticated backend reads and writes, followed by testing with separate accounts and devices.
- The backend OCR endpoint should not be described as an active end-to-end UI feature until authentication, credentials and the complete request flow have been tested.
- Voice reminders are on-demand. They are not a guarantee of scheduled background alerts or push notifications.
- A successful configuration check alone does not prove that an external voice or OCR service can process a real request.

## Testing and validation

Automated checks documented for this project include:

- PWA-related checks.
- Schedule-engine unit tests (5/5 passed in the recorded validation run).
- TypeScript/TSX syntax transpilation across 58 files with no syntax diagnostics in that run.

A full frontend/backend typecheck and production build were not completed in that validation run because dependency installation was blocked by npm registry/cache availability. Live Supabase, Gemini OCR, voice-service, two-device synchronization and deployed-hosting behaviour were not verified in that run.

These results describe a recorded validation run, not a guarantee that every environment or later code change will pass. Consult the testing documentation and rerun checks after installing dependencies.

## Safety and privacy

- Always verify OCR-extracted medication names, strengths, dosage instructions and schedules against the original prescription with a qualified professional.
- Do not use generated reminders as a substitute for medical advice.
- Do not commit `.env`, `.env.local`, API keys, Supabase service-role keys, access tokens or other secrets.
- If a credential has ever been committed or publicly exposed, revoke and rotate it.
- Use test accounts and non-sensitive sample data when demonstrating the project.

## Further documentation

- [Deployment guide](docs/DEPLOYMENT.md)
- [Testing report](docs/TESTING.md)
- [Architecture documentation](docs/ARCHITECTURE.md)
- [Historical development notes](docs/history/)

Some documentation files may be added or expanded as the project evolves. The README is the high-level project overview; implementation-specific setup should be checked against the relevant application environment templates and backend documentation.

## Contributing

Contributions, suggestions and improvements are welcome. Please open an issue to discuss significant changes before submitting a pull request.
