# Paati's Pillbox

An AI-assisted, multilingual medication reminder and family-care demo. This repository keeps the **frontend and backend in one Git repository**, while allowing them to run independently.

## Repository structure

```text
paatis-pillbox/
├── frontend/   # Next.js 16 + React + TypeScript
├── backend/    # Express + TypeScript APIs, including OCR
├── .gitignore
└── README.md
```

## Run the frontend

Requirements: Node.js 20.9+ (Node 22 LTS recommended).

```bash
cd frontend
npm install
copy .env.example .env.local
npm run dev
```

Open http://localhost:3000.

The frontend can run independently for the UI/demo features. Some OCR/API functions in the separate backend will not be available unless explicitly configured to call that backend.

### ElevenLabs AI voice reminders

The patient medicine card includes browser speech playback and on-demand ElevenLabs AI audio. Voice generation runs through the Express backend; the browser calls the same-origin Next.js proxy at `/api/voice/reminder`.

Put these values in **`backend/.env` only**:

```env
ELEVENLABS_API_KEY=your_api_key
ELEVENLABS_TAMIL_VOICE_ID=your_tamil_voice_id
ELEVENLABS_ENGLISH_VOICE_ID=your_english_voice_id
ELEVENLABS_MODEL_ID=eleven_multilingual_v2
```

In `frontend/.env.local`, set `BACKEND_API_URL=http://localhost:5000`. Do not put the ElevenLabs key in the frontend environment or any `NEXT_PUBLIC_` variable. Some ElevenLabs Library voices can be previewed in the website but require a paid plan for API use. The health endpoint reports whether configuration values exist; only a successful audio response proves that a voice is API-accessible.

For Vercel, set the ElevenLabs values on the **backend service**, and set `BACKEND_API_URL` on the frontend to the backend's HTTPS URL. Redeploy both services after changing environment variables.

## Run the backend separately

The backend contains the Express API and OCR routes. It is intentionally not merged into the Next.js app.

```bash
cd backend
npm install
copy .env.example .env
```

Fill in the backend environment values required by your configured Supabase and Gemini services. Then:

```bash
npm run dev
```

The API health endpoint is http://localhost:5000/api/health.

To compile and run the backend:

```bash
npm run build
npm start
```

## GitHub setup

From this repository root:

```bash
git init
git add .
git status
git commit -m "Initial commit: Paati's Pillbox monorepo"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/paatis-pillbox.git
git push -u origin main
```

Before committing, confirm `git status` does not list `.env`, `.env.local`, API keys, service-role keys, or other credentials. The root `.gitignore` excludes environment files but permits `.env.example` templates.

## Important architecture notes

- This is a **monorepo**, not a fully integrated full-stack deployment.
- Frontend and backend have separate dependencies, environment variables, start commands, and build processes.
- The ElevenLabs feature is integrated into the frontend through a server-side Next.js API route.
- Local browser storage is not a shared cross-device database. Caregiver/patient synchronization between different devices requires a shared database/realtime service.
- Voice reminders are on-demand playback while the app is open; they are not scheduled background push notifications.
- Medication and OCR output must be checked against the original prescription. This demo does not replace professional medical advice.

## Run both applications from the repository root

Install each application's dependencies once:

```bash
npm --prefix backend install
npm --prefix frontend install
```

Then use separate terminals:

```bash
npm run dev:backend
npm run dev:frontend
```

Build checks:

```bash
npm run build:backend
npm run build:frontend
```

## Backend connection check

Set `BACKEND_API_URL=http://localhost:5000` in `frontend/.env.local`. The Settings page checks the backend through a same-origin Next.js route, so browser CORS is not needed for this diagnostic.
Open **Settings → Data management → Test connection** to check the Express health endpoint. The backend accepts a comma-separated allowlist in `backend/.env` under `FRONTEND_URL` (for example `http://localhost:3000,https://your-app.vercel.app`).

The backend exposes `/api/health`, `/api/auth`, `/api/patients`, `/api/medicines`, `/api/doses`, and `/api/ocr`. Run `backend/supabase/schema.sql` in the Supabase SQL Editor to create the tables and Row Level Security policies expected by these controllers. Protected endpoints require a real Supabase access token in the `Authorization: Bearer <token>` header.

## Integration status — read before deployment

The frontend still uses its demo login and browser-local application store. The Express backend uses Supabase Auth and Supabase tables. These are intentionally not silently mixed: a local demo session is **not** a valid Supabase access token. The settings health check confirms reachability only; it does not claim that medicines or dose confirmations are syncing to Supabase or across devices. To complete full-stack data integration, replace the demo login with Supabase Auth and map the frontend data model to the deployed Supabase schema before enabling the protected API calls.

The prescription page currently uses browser-side Tesseract OCR with English and Tamil language data. The backend also contains a Gemini-powered `/api/ocr/scan` endpoint, but it requires a Supabase-authenticated request and `GEMINI_API_KEY`; the current demo login does not satisfy that authentication requirement. Do not present the backend OCR as active in the UI until Supabase Auth is connected and the endpoint is tested.

Never copy a real `.env` file into Git. Only commit `.env.example` templates. Rotate any API key that has previously been committed or shared.

## Supabase schema and caregiver/patient linking

The backend expects profiles, patients, medicines, dose_logs, and patient_invites tables with matching RLS policies. Run `backend/supabase/schema.sql` in the Supabase SQL Editor before testing registration, login, patient profiles, medicines, or dose confirmations. New Auth users receive a `profiles` row through a database trigger. Public registration is patient-only; caregiver provisioning remains an administrator action.

To link a patient login to a caregiver-managed patient record, the caregiver calls `POST /api/patients/:id/invite` and shares the one-time 24-hour code privately. The patient signs in and calls `POST /api/patients/accept-invite`. The database stores only a hash, checks the role and expiry, and prevents an already-linked profile from being reassigned.

## Current integration boundary

The current UI's demo login and local browser storage are preserved for the hackathon walkthrough. The Supabase schema and backend endpoints are now prepared for real authenticated persistence, but the demo login is not converted into a Supabase session in this build. Do not claim cross-device synchronization until the UI login and data services are switched to real Supabase Auth and tested with two separate accounts/devices.

## Current integration status

- Frontend demo mode remains available and stores demo data in the browser.
- Backend has Supabase-authenticated patient, medicine, dose, OCR and dashboard APIs.
- `frontend/src/lib/backend-api.ts` is the typed API client for the backend, including login, registration, refreshable sessions, caregiver invitations, dose confirmation and dashboard retrieval. The existing demo pages have not yet been switched over to it; this avoids silently changing the hackathon demo's login/data behaviour.
- To link a real caregiver and patient, apply `backend/supabase/schema.sql`, create a caregiver account using the provisioning script, create a patient profile, generate a one-time invite, then accept it from a signed-in patient account.
- Demo localStorage is device/browser-specific. Real cross-device sync requires using the authenticated backend API (or Supabase client) for all reads and writes.

See `backend/API-REFERENCE.md` for routes and smoke-test instructions. See `docs/ARCHITECTURE.md` for the data flow and `docs/DEPLOYMENT-CHECKLIST.md` before hosting.


## V5 schedule automation

V5 adds foreground dose generation and missed-dose processing. See [`docs/V5-CHANGELOG.md`](docs/V5-CHANGELOG.md) for behaviour, safety boundaries and a manual test checklist. Run `npm run check:all` to execute the PWA checks and schedule-engine unit tests. The automation runs only while a browser tab is active; reliable alerts while all devices are closed still require a hosted scheduler and push provider.


## V6 — backend authentication switch

The login screen now supports two explicit modes:

- **Demo mode (default):** the existing local demo accounts and local browser data.
- **Backend mode:** set `NEXT_PUBLIC_AUTH_MODE=backend` and `NEXT_PUBLIC_BACKEND_URL` in `frontend/.env.local`. Login is verified by the Express API/Supabase Auth; the returned access and refresh tokens are held in the browser session storage, and the app session records the backend profile and role. Role mismatch logs the backend session out rather than routing to the wrong dashboard.

Example frontend environment (do not commit real secrets):

```env
NEXT_PUBLIC_AUTH_MODE=backend
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

Backend mode requires the backend to be configured and running, Supabase Auth enabled, a matching `profiles` row, and the V4/V5 database migrations applied. Patient self-registration remains a separate flow; caregiver provisioning remains restricted. The rest of the dashboard data operations are still local-demo-backed in this milestone, so this switch does **not** yet mean complete cross-device synchronization.

## V7 backend read integration

V7 loads authenticated patient, medicine, and dose data from the backend when `NEXT_PUBLIC_AUTH_MODE=backend`. It refreshes on login, focus, and a 30-second visible-tab interval. Demo mode remains isolated in local storage. See `docs/V7-CHANGELOG.md` for setup and the remaining write/realtime integration boundary.


## V8 development update

See `V8-INTEGRATION-GUIDE.md` for setup, backend integration behavior, ElevenLabs configuration, and PowerShell commands. See `V8-VALIDATION-REPORT.txt` for the exact validation status and remaining work.


## V10 — Idempotent dose scheduling
See `V10-INTEGRATION-GUIDE.md` and apply `backend/supabase/v10-dose-idempotency.sql` before using the V10 schedule generator.
