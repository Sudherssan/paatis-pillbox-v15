# Paati's Pillbox — V10 Integration Guide

## V10: reliable scheduled-dose generation

V10 adds a caregiver-only backend schedule generator for the next 7 days (API permits 1–14 days), using the medicine's approved comma-separated `HH:mm` times. It respects medicine start/end dates, converts the browser's local timezone offset to UTC, skips `As needed`, `Not specified`, and `Other`, and leaves existing dose statuses untouched. A database unique index on `(medicine_id, scheduled_at)` makes repeated schedule generation idempotent. The foreground app asks the backend to top up the selected caregiver patient's schedule at startup and every six hours. Demo mode retains its local schedule engine.

## Required database migration

Run `backend/supabase/v10-dose-idempotency.sql` in Supabase SQL Editor. The migration adds the unique index and ensures `dose_logs` is in the Realtime publication. If the index fails, check for existing duplicates first:

```sql
select medicine_id, scheduled_at, count(*)
from public.dose_logs
group by medicine_id, scheduled_at
having count(*) > 1;
```

Resolve duplicates carefully before retrying; do not delete dose history blindly. The full schema also includes the same unique index for fresh installations.

## API

`POST /api/doses/generate` (authenticated caregiver)

```json
{
  "patient_id": "<patient UUID>",
  "from_date": "YYYY-MM-DD",
  "days": 7,
  "timezone_offset_minutes": -330
}
```

The frontend supplies the local date and `Date.getTimezoneOffset()`. The endpoint returns `created` and `considered`. Repeating the request does not duplicate dose records or reset a taken dose.

## Important boundaries

- This is foreground top-up, not an always-on server scheduler. If all devices are closed, future rows are not generated until a caregiver opens the app. A trusted scheduled server job is a later deployment task.
- Only valid explicit `HH:mm` values are scheduled. OCR-extracted or manually entered prescription data must be reviewed and confirmed by a caregiver; this feature does not infer dosage timing.
- RLS must remain enabled. Apply the migration to the same Supabase project configured by the backend.
- Test with two real accounts and devices before relying on reminders.
