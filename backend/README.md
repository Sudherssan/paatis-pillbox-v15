# Paati's Pillbox Backend

Express + TypeScript API. This folder is kept independent from the Next.js frontend.

## Setup

```bash
npm install
copy .env.example .env
```

Fill the required Supabase and Gemini values in `.env`. Never commit `.env`.

## Development

```bash
npm run dev
```

Health check: http://localhost:5000/api/health

## Build and run

```bash
npm run build
npm start
```

OCR routes are part of this backend. The frontend and backend are not automatically wired together by placing them in the same repository; configure the frontend API base URL and CORS deliberately if/when you choose to connect them.

## Supabase database setup (required for real multi-device data)

1. Open Supabase → SQL Editor.
2. Run `supabase/schema.sql` from this repository.
3. In Authentication → Providers, enable Email.
4. Add `SUPABASE_URL` and `SUPABASE_ANON_KEY` to `backend/.env`.
5. Register users through `/api/auth/register` (patient) or provision a caregiver with the admin script. Caregiver role must not be self-selected at public registration.
6. Create the caregiver's patient record. To let a patient sign in and see the same record, set `patients.user_id` to that patient's Auth user UUID using an authorized admin workflow.

The schema enables Row Level Security. Caregivers can manage their own patient records; linked patients can read their patient record, medicines and dose history. Review these policies against your final deployment's exact role model before using real patient information.

## Caregiver and patient linking

Apply the complete `supabase/schema.sql` file in the Supabase SQL Editor. A caregiver can create a patient profile and call `POST /api/patients/:id/invite`. The returned one-time code expires after 24 hours; share it privately. The patient must register/sign in with a patient-role account and call `POST /api/patients/accept-invite` with the code. Only a SHA-256 hash is stored in the database. The database RPC validates the caregiver owner, patient role, expiry, and one-time use.

## API reference and smoke test

See [API-REFERENCE.md](./API-REFERENCE.md) for protected endpoints, payload examples, and an end-to-end smoke-test sequence.
