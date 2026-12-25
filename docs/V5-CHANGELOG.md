# Paati's Pillbox V5 — Schedule and alert reliability

## What changed

- Added `frontend/src/lib/services/schedule-engine.ts` to create today's dose records from the medicine's explicitly saved time (one time or comma/semicolon-separated exact times).
- Schedule creation is idempotent: re-running it does not create duplicate records for the same medicine and local date/time.
- Medicines outside their start/end dates or marked inactive/paused/completed/discontinued are not scheduled.
- `every other day` follows the saved start date. `weekly` medicines are intentionally not auto-generated because the current medicine model does not store a weekday; the app does not guess.
- Added a foreground automation component. It runs on app load, tab focus/visibility and once per minute while open.
- Pending doses become missed after the existing 30-minute grace period. A single high-priority caregiver notification is created per dose.
- A missed dose can still be confirmed later; it changes to `late`, and its earlier missed alert is marked read.
- Optional browser notifications are sent through the registered service worker only after the user grants permission. Lock-screen text is generic and does not disclose medicine or patient names.
- Service-worker notification taps open the notifications page.

## Important boundaries

This V5 automation runs only while the web app is open on a device. Browser notifications are device-specific and permission-dependent. It is **not** a server-side scheduler, remote push service, or cross-device database sync. If every device is closed, a missed-dose alert cannot be guaranteed. Reliable remote alerts require a hosted scheduled worker plus a push provider and authenticated backend data.

The schedule engine uses the explicit `Medicine.time` field in the current data model. It accepts one time or multiple exact times separated by commas/semicolons (for example `08:00 AM, 08:00 PM`). It does not infer extra times from text such as "twice daily". A future schema should store an array of exact local times, timezone, weekday rules, and DST policy before multi-time schedules are automated.

## Test checklist

1. Add an active medicine with a valid `hh:mm AM/PM` time and start date today or earlier.
2. Open the app. One pending dose should be created for today.
3. Refresh or open another tab. No duplicate dose should appear.
4. Wait until 30 minutes after a scheduled time (or use a controlled test clock in development). One missed-dose notification should be created.
5. Enable browser alerts in Notifications settings. A newly missed dose should display a generic OS notification.
6. Confirm a missed dose later. It should become `late`; its earlier missed notification should be read.
7. Test a paused or out-of-date medicine; no new dose should be generated.

## Verification boundary

Static TypeScript/TSX transpilation and project-level checks are run for the archive. A full Next.js production build and live Supabase/backend tests are reported separately; they must not be inferred from syntax checks.
