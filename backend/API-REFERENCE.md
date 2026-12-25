# Paati's Pillbox API reference

All `/api` routes return JSON. Protected routes require `Authorization: Bearer <Supabase access token>`. The API uses the caller's Supabase JWT and relies on Row Level Security; do not send a service-role key from a browser.

## Health
- `GET /api/health` — service status and non-secret integration readiness flags.

## Authentication
- `POST /api/auth/register` — `{ "full_name": "Paati", "email": "...", "password": "..." }` (patient self-registration).
- `POST /api/auth/login` — `{ "email": "...", "password": "..." }`.
- `POST /api/auth/refresh` — `{ "refresh_token": "..." }`; exchange a valid refresh token for a new session.
- `GET /api/auth/me` — current profile.
- `POST /api/auth/logout` — revoke current Supabase session.

## Patients and linking
- `GET /api/patients` — patients visible to the current account.
- `POST /api/patients` — `{ "name": "Paati", "age": 72 }` (caregiver creates a patient profile).
- `POST /api/patients/:id/invite` — caregiver creates a one-time 24-hour linking code. Share it privately with the patient.
- `POST /api/patients/accept-invite` — patient sends `{ "code": "..." }` after signing in. Only a patient-role account can accept it.
- `GET /api/patients/:id`, `PUT /api/patients/:id`, `DELETE /api/patients/:id` — patient profile operations, subject to RLS.

## Medicines and doses
- `GET /api/medicines?patient_id=<uuid>`
- `POST /api/medicines` — `{ "patient_id": "<uuid>", "name": "...", "dosage": "...", "frequency": "...", "time": "..." }`.
- `PUT /api/medicines/:id`, `DELETE /api/medicines/:id`
- `GET /api/doses?patient_id=<uuid>`
- `POST /api/doses` — `{ "medicine_id": "<uuid>", "scheduled_at": "2026-12-24T08:00:00+05:30" }`.
- `PATCH /api/doses/:id/taken` — confirms a pending dose as the signed-in user.
- `GET /api/dashboard/summary?patient_id=<uuid>` — patient, medicine list, recent dose history and adherence summary.
- `POST /api/ocr/scan` — `{ "image": "<base64 or data URL>", "mimeType": "image/jpeg" }` (JPEG/PNG/WebP, max 10 MB; requires Gemini).

## Local smoke test

1. Apply `supabase/schema.sql` in the Supabase SQL Editor.
2. Configure `backend/.env` from `.env.example`.
3. Run `npm install`, then `npm run dev` from `backend/`.
4. Open `http://localhost:5000/api/health`.
5. Sign in using `/api/auth/login`, copy the returned `session.access_token`, and use it as a Bearer token for protected routes.
6. Create caregiver patient profile, request an invite, register/sign in with a patient account, then accept the invite.
7. Verify that both accounts can see the linked patient's medicines and dose status, while unrelated accounts cannot.

The frontend demo login still uses local demo sessions. These backend routes are not automatically called by the demo UI yet. Do not present local demo login as real authentication or claim that demo localStorage synchronizes across devices.
