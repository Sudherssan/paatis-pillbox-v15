# V6 — Authentication bridge

## Delivered
- Login can run in explicit backend mode using the existing Express/Supabase Auth API client.
- The returned profile role is checked against the selected role before navigation.
- Backend access/refresh tokens remain in sessionStorage; the UI-compatible session stores profile identity only.
- Demo login remains the default and is not silently mixed with backend mode.
- Logout attempts server sign-out when a backend token exists and always clears local UI session state.
- README documents the exact environment switch and prerequisites.

## Configure
Create `frontend/.env.local` with `NEXT_PUBLIC_AUTH_MODE=backend` and `NEXT_PUBLIC_BACKEND_URL=http://localhost:5000`, then restart Next.js. Configure backend Supabase variables separately.

## Important boundary
Only authentication is bridged in V6. Existing patient, medicine, dose, prescription, and notification screens still use local storage services. Do not present this milestone as full cloud sync or production readiness. Registration flow and two-device validation remain for later versions.
