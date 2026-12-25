# Paati's Pillbox — architecture and data flow

## Runtime layout

```mermaid
flowchart LR
  C[Caregiver browser] --> F[Next.js frontend]
  P[Patient browser] --> F
  F -->|Demo mode: browser-local storage| L[(Local storage)]
  F -->|Live API client: Bearer access token| B[Express API]
  F -->|Same-origin AI voice request| V[Next.js voice proxy]
  V -->|POST /api/voice/reminder| B[Express API]
  B -->|JWT-scoped queries + RLS| S[(Supabase Auth + Postgres)]
  B -->|Prescription image| G[Gemini OCR]
  B -->|Text-to-speech| E[ElevenLabs]
  S -. Realtime publication available; demo UI not yet subscribed .-> F
```

## Caregiver-to-patient linking

1. A trusted admin provisions the caregiver account; public self-registration always creates a patient role.
2. The caregiver creates a patient profile. The database records the caregiver as `owner_id`.
3. The caregiver requests an invite. The backend generates a random one-time code and sends only its SHA-256 hash to a Supabase security-definer RPC.
4. The caregiver shares the raw code privately with the patient. It expires after 24 hours.
5. The patient signs in to a patient-role account and submits the code. The RPC locks the invite row, checks expiry and one-time use, prevents linking an already-linked profile to another account, and sets `patients.user_id`.
6. RLS allows the caregiver and linked patient to read that patient's records. Medicine and dose creation remains caregiver-only; either linked user may confirm a dose, with confirmation metadata guarded by a database trigger.

## Important separation

The current visual demo remains local-first. `frontend/src/lib/backend-api.ts` is a prepared typed client for the live API, but the existing AppContext and demo login are not yet migrated to it. Do not mix demo records with Supabase UUID records. Cross-device sync only exists after all relevant screens use the live API/database path.

## Trust boundaries

- Never put a Supabase service-role key, Gemini key, or ElevenLabs key in a `NEXT_PUBLIC_` variable.
- The Express API uses the caller's Supabase JWT and anon key; database RLS is the authorization boundary.
- Caregiver roles are assigned by the admin provisioning script, not by public registration metadata.
- OCR extracts visible text only. A caregiver must review every extracted medicine and dosage against the original prescription before saving; OCR output is not medical advice.
- Browser reminders require the app to be open. Reliable background push reminders need a deployed scheduler/worker and a push provider.
