# V15 — Voice integration and diagnostics fixes

- Added a same-origin Next.js voice proxy at `/api/voice/reminder`; browser components no longer call the Express host directly for ElevenLabs audio.
- Fixed the reusable `PatientDoseCard` component's obsolete `/api/elevenlabs/voice` path and included the selected `en`/`ta` language.
- The Express route now uses `ELEVENLABS_MODEL_ID` (default `eleven_multilingual_v2`) and distinguishes common provider errors: invalid key, paid-plan-only Library voice, voice access denied, missing voice ID, invalid model/settings, and quota/rate limits.
- Kept ElevenLabs credentials server-side in `backend/.env`; updated environment examples, setup documentation and deployment checklist.
- Improved audio cleanup and user-facing errors in the active patient dashboard.

## Validation

- PWA checks: passed.
- Schedule engine tests: 5/5 passed.
- TypeScript/TSX syntax transpilation: 58 files, zero syntax diagnostics.
- Full backend/frontend typecheck and production build: not completed because dependencies could not be installed in this environment (npm registry/cache unavailable).
- Live ElevenLabs, Supabase, OCR and browser playback: not run because user credentials and connected services are not available here.
- Important existing limitation: the patient dashboard and several caregiver screens still use demo/localStorage data paths; the backend API client is not yet the complete end-to-end data source for every screen.
