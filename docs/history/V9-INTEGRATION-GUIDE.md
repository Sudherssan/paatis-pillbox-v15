# Paati's Pillbox V9 — Patient and family integration

## What changed
- Patient create, update, and delete now use the authenticated backend API in backend-auth mode; demo mode continues to use the local demo data service.
- Caregiver patient-management page now reads the shared AppContext patient list and routes add/edit/delete through the context methods.
- Caregiver can generate a single-use patient invitation. The UI shows the code and allows copying it; it expires in 24 hours.
- Added `/patient/link` for a signed-in patient to accept a caregiver invitation.
- Added browser Supabase Realtime subscriptions for the selected patient, medicines, and dose logs. Events trigger a fresh authorized backend dashboard read. Existing 30-second visible-tab polling remains as fallback.
- Added `patients` to the `supabase_realtime` publication in the schema.

## Required environment
In `frontend/.env.local`, configure:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Never put a Supabase service-role key or ElevenLabs secret in a `NEXT_PUBLIC_` variable. The backend access token used for Realtime must be a valid Supabase Auth JWT issued by the same Supabase project.

## Supabase setup
1. Apply the current `backend/supabase/schema.sql` to the intended Supabase project.
2. Confirm `patients`, `medicines`, and `dose_logs` are members of the `supabase_realtime` publication.
3. Confirm RLS policies are enabled and the patient invite RPC functions exist.
4. Use a caregiver account to create a patient and generate an invitation.
5. Sign in separately with a patient-role account on another browser/device and open `/patient/link`.
6. Paste the invitation code. Confirm the caregiver and patient dashboards refresh after a dose is confirmed.

## Local run (PowerShell)
Frontend terminal:

```powershell
cd .\frontend
npm ci
npm run dev
```

Backend terminal:

```powershell
cd .\backend
npm ci
npm run dev
```

## Important limitations
- This build's patient table only persists `name` and `age` in the backend schema. Relationship, location, phone, email, and notes remain frontend-only display metadata until the database schema and API are deliberately extended.
- Realtime is implemented in the frontend but has not been live-verified against your Supabase project. It requires the correct project URL, public key, valid Supabase JWT, publication membership, and RLS.
- The patient dashboard's legacy medicine/dose screen still has demo-oriented code paths in places. Do not claim the full patient device workflow is production-verified until the two-account test is completed.
- Invitation codes are sensitive credentials. Share privately and never include them in screenshots or public logs.
