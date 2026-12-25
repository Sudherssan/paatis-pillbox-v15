# Paati's Pillbox V8 — Integration Upgrade

## What changed from V7

- Backend-authenticated medicine creation, editing, and deletion now call the Express/Supabase API.
- Patient dose confirmation now calls the authenticated backend and updates the UI only after the server accepts the confirmation.
- Demo mode retains the existing local services and local persistence.
- Backend mode no longer writes medicine mutations or dose confirmations into the demo localStorage store.
- Added typed mapping from backend medicine/dose records to frontend display models.
- Medicine form and patient dose card now await server writes and surface failures rather than reporting false success.
- Existing visible-tab refresh/polling remains the cross-device refresh mechanism (30 seconds); this release does not claim Supabase Realtime subscriptions.

## Required environment

### `backend/.env`
Copy `backend/.env.example` to `backend/.env` and set:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `GEMINI_API_KEY` (only for OCR)
- `FRONTEND_URL` (include localhost and the deployed frontend origin, comma-separated)

### `frontend/.env.local`
Copy `frontend/.env.example` to `frontend/.env.local` and set:
- `NEXT_PUBLIC_BACKEND_URL=http://localhost:5000`
- `BACKEND_API_URL=http://localhost:5000`
- `ELEVENLABS_API_KEY` (server-side only)
- `ELEVENLABS_VOICE_ID` (server-side only)

Never prefix the ElevenLabs secret with `NEXT_PUBLIC_`. Never commit `.env` or `.env.local`.

## ElevenLabs voice reminders

The patient dose card already calls the same-origin `/api/elevenlabs/voice` route. The route:
- Keeps the API key on the server.
- Uses `eleven_multilingual_v2` for English/Tamil-compatible multilingual speech.
- Caps text length and applies a per-process request limiter.
- Returns MPEG audio; the patient card manages the audio URL lifecycle.
- Falls back to the browser's built-in speech feature when the user chooses that option.

A connected ElevenLabs voice search returned `Ritika – Calm Online Tutor` (voice ID `BpHR2xqius01V38lkvV9`) as an Indian-English candidate. This is not confirmed as a Tamil-native voice; test both Tamil and English pronunciation with your actual API account before choosing it in `ELEVENLABS_VOICE_ID`. The in-memory limiter is per server process and is not a distributed production rate limiter. Configure provider quotas and consider a shared limiter before high-volume deployment.

## Local run (PowerShell)

From the extracted project folder:

```powershell
# Terminal 1 — backend
cd .\backend
Copy-Item .env.example .env
npm install
npm run dev

# Terminal 2 — frontend
cd ..\frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

Set the real environment values in the files before expecting authenticated backend or ElevenLabs calls to work.

## Validation

Run:
```powershell
# frontend
npm run test:schedule
npm run check:pwa
npm run build

# backend
npm test
npm run build
npm run smoke
```

`npm run smoke` requires the backend server to be running. The Supabase schema must be applied to the intended Supabase project first.

## Not yet verified / known limitations

- No connected Supabase project or Vercel project named for this app was available to this build session; no remote project was modified or deployed.
- No live Supabase credentials, Gemini key, or ElevenLabs key were present, so live API calls cannot be claimed as tested.
- Full dependency installation timed out in this build environment. Run `npm ci` or `npm install` locally before production build/typecheck.
- Backend CRUD for patient profiles and invitation flow still needs full UI integration.
- Dose schedule generation/roll-forward and idempotent schedule creation still need implementation.
- Polling is used for cross-device refresh; true Supabase Realtime client subscriptions remain future work.
- Background push delivery is not guaranteed by an open browser tab; service worker notifications require a supported push subscription and server-side sender.
- OCR output must be reviewed and verified by a caregiver/clinician before medicine data is saved. OCR is not a prescription authority.
