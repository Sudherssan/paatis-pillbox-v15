# Deployment checklist

## 1. Supabase

- Create a Supabase project.
- Run the full `backend/supabase/schema.sql` in the SQL Editor.
- Confirm the `profiles`, `patients`, `medicines`, `dose_logs`, and `patient_invites` tables exist and RLS is enabled.
- Confirm Realtime publication includes `medicines` and `dose_logs`.
- Keep the service-role key server-side only; it is needed only for the caregiver provisioning script.

## 2. Backend hosting

Deploy the `backend/` directory as a Node.js service. Use Node 22 LTS and the commands:

- Build: `npm run build`
- Start: `npm start`

Configure these backend environment variables:

- `PORT` (provided by the host if required)
- `FRONTEND_URL` (exact deployed frontend origin; comma-separate trusted preview origins)
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `GEMINI_API_KEY` (for OCR)
- `SUPABASE_SERVICE_ROLE_KEY` only for the one-time caregiver provisioning command; do not expose it to frontend runtime
- `ELEVENLABS_API_KEY`, `ELEVENLABS_TAMIL_VOICE_ID`, `ELEVENLABS_ENGLISH_VOICE_ID`, and `ELEVENLABS_MODEL_ID=eleven_multilingual_v2` for AI voice

Verify `https://YOUR_BACKEND_HOST/api/health` returns JSON with `success: true`.

## 3. Frontend hosting

Deploy `frontend/` as the Next.js application. Configure:

- `BACKEND_API_URL` to the backend's HTTPS URL (server-side health proxy)
- `BACKEND_API_URL` to the backend's HTTPS URL (also used by the same-origin voice proxy)
- `NEXT_PUBLIC_BACKEND_URL` to the backend's HTTPS URL only for the typed browser API client; ensure that exact frontend origin is listed in backend `FRONTEND_URL`
- `NEXT_PUBLIC_APP_URL` to the deployed frontend URL

Do not use `NEXT_PUBLIC_` on any secret key. Redeploy after changing environment variables.

## 4. Functional verification

- Caregiver account can sign in and create a patient profile.
- Patient registration creates a patient-role profile.
- Caregiver invitation expires after 24 hours and can be accepted once.
- A patient cannot create caregiver-owned medicine records or elevate their role.
- Both linked accounts can read the same patient's medicine and dose records.
- Patient dose confirmation records the correct `confirmed_by` user and timestamp.
- OCR rejects unsupported file types and images over 10 MB; review OCR results manually.
- ElevenLabs voice works only after backend key/voice IDs are configured and the selected voices are API-eligible on the account. Verify by generating and playing an actual audio response; a green health flag checks configuration only.
- Test on two separate devices/browsers, not two tabs sharing the same localStorage.

## 5. Before public release

- Migrate login/register/AppContext and medicine/dose screens from demo localStorage to the live API client.
- Add refresh-token revocation/rotation handling to the UI logout lifecycle and test expiry behaviour.
- Move OCR rate limiting from process memory to a shared store for multi-instance deployments.
- Add automated integration tests against a non-production Supabase project.
- Add a background notification scheduler and push provider if reminders must arrive while the app is closed.

## Installable app / offline shell (PWA)

- The frontend now includes `public/manifest.json`, app icons, and a production-only service worker.
- Deploy the frontend over HTTPS (Vercel provides HTTPS), then open it in Chrome on Android and use **Install app** / **Add to Home screen**.
- The service worker caches only the static offline page, manifest, icons, and immutable Next.js static assets. It deliberately does **not** cache authenticated pages, API responses, Supabase data, prescriptions, or OCR uploads.
- When offline, navigation shows a clear offline page. Dose confirmations and medicine edits are **not** queued offline and must not be assumed synced. Reconnect before viewing current schedules or confirming doses.
- After changing the service worker, close/reopen the installed app or refresh twice to allow the browser to activate the update. Browser support and install prompts vary by device.
