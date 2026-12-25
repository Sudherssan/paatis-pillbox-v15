# V7 — Authenticated backend read integration

## What changed

- Backend-authenticated sessions now load patient records from the Express API rather than presenting the local demo patient list.
- The selected patient's dashboard endpoint supplies medicines and dose history; these are mapped into the existing UI model without writing remote data into the demo local-storage database.
- The app refreshes backend data on login/auth change, browser focus, and every 30 seconds while the tab is visible.
- Added typed backend API methods for patient update/delete, medicine update/delete, and dose creation so the next integration step has a consistent client surface.
- Existing demo accounts and local demo storage remain available when `NEXT_PUBLIC_AUTH_MODE` is not `backend`.

## Configuration

`frontend/.env.local`:

```env
NEXT_PUBLIC_AUTH_MODE=backend
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

Restart Next.js after changing environment variables. The backend must be running, Supabase schema must be applied, and the signed-in account must have valid access to at least one patient for the dashboard summary to load.

## Important boundaries

V7 integrates authenticated **read/hydration** for patient list, selected-patient medicines, and dose history. The existing context write handlers still use local demo services. Do not interpret this release as complete cross-device CRUD or realtime synchronization. Polling is a lightweight refresh, not Supabase Realtime. No live Supabase credentials or two-device environment were available for end-to-end verification.
