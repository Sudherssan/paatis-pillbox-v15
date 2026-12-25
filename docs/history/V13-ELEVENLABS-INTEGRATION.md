# V13 — ElevenLabs voice integration

## What changed
- Added `POST /api/voice/reminder` to the Express backend.
- The backend reads `ELEVENLABS_API_KEY`, `ELEVENLABS_TAMIL_VOICE_ID`, and `ELEVENLABS_ENGLISH_VOICE_ID` from `backend/.env` only. The patient page sends its selected language (`ta` or `en`) so the backend chooses the matching voice. `ELEVENLABS_VOICE_ID` remains an optional fallback for older clients. No key is exposed to browser code.
- The actual `/patient` medicine cards now show an **AI voice** button in English and Tamil.
- Audio is generated on demand using `eleven_multilingual_v2`, played in the browser, and stopped by pressing the same button.
- Added request validation, a per-IP in-memory limit (8 requests/minute), timeout handling, safe provider error messages, and an ElevenLabs configuration flag in `/api/health`.
- Removed the unused Next.js duplicate voice endpoint; the patient page now calls the Express API.

## Configuration
1. Copy `backend/.env.example` to `backend/.env`.
2. Set `ELEVENLABS_API_KEY`, `ELEVENLABS_TAMIL_VOICE_ID`, and `ELEVENLABS_ENGLISH_VOICE_ID` in `backend/.env`.
3. In `frontend/.env.local`, set `NEXT_PUBLIC_BACKEND_URL=http://localhost:5000`.
4. Restart both servers after changing environment files.

Never put the ElevenLabs key in a `NEXT_PUBLIC_` variable or commit `.env` files.

## Run locally
Backend terminal:
```powershell
cd backend
npm install
npm run dev
```
Frontend terminal:
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000/patient`, then press **AI voice** on a medicine card. Choose Tamil or English using the language setting first.

## Verify configuration
Open `http://localhost:5000/api/health`. The JSON should include `integrations.elevenLabsConfigured: true` when the API key and both language voice IDs (or a fallback voice ID) are present.

## Test the voice endpoint
```powershell
$body = @{ language = 'en'; text = 'Hello. This is a medicine reminder. Please take your medicine as prescribed.' } | ConvertTo-Json
Invoke-WebRequest -Uri 'http://localhost:5000/api/voice/reminder' -Method Post -ContentType 'application/json' -Body $body -OutFile '.\voice-test.mp3'
```
Play `voice-test.mp3` to verify actual provider audio.

## Important limitations
- A valid ElevenLabs account, API key, voice ID, internet access, and sufficient quota are required for live audio. These were not available in the build environment, so no live provider call is claimed.
- Tamil pronunciation depends on the chosen voice. Test it with a native Tamil speaker before relying on it.
- The rate limiter is in-memory and per server process; production multi-instance deployment should use a shared limiter and authenticated user-level quotas.
- Voice playback is on demand, not a background notification. It does not automatically speak while the app is closed.
- This feature reads the medicine information already displayed in the patient page. It does not validate prescription correctness.
