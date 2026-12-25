# V11 changelog

## Fixed
- Removed the patient-management page's undefined `resetDemo` click handler.
- Removed its unused `RefreshCw` import.

## Why the Reset demo button was removed
The page did not implement a reset operation. Reintroducing a fake local reset could be unsafe or misleading in authenticated backend mode. Patient records should only be changed through explicit, authenticated data operations.

See `V11-FIX-REPORT.txt` for validation and known limitations.
