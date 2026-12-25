# Paati's Pillbox — frontend fixes

## What changed
- Fixed the medicine service's broken update function (a misplaced debug snippet referenced undefined variables).
- Aligned patient records from the caregiver UI with shared browser storage before adding a medicine.
- Made medicine form errors display the actual reason instead of a generic message.
- Removed the medicine list's incorrect default patient filter so newly saved records are visible.
- Replaced the prescription page's fake OCR placeholder with browser-side Tesseract OCR for JPG, PNG and WEBP images.
- Added a caregiver verification gate: only medicine entries explicitly checked by the caregiver are copied into the shared medicine schedule.

## Run
```cmd
npm install
npm run dev
```
Open http://localhost:3000.

## OCR notes
- OCR runs in the browser and loads Tesseract.js from jsDelivr; an internet connection is required the first time.
- Image formats supported: JPG, PNG and WEBP.
- PDF preview/upload remains available, but direct PDF OCR is not implemented. Export or screenshot the prescription page as an image.
- OCR is English-only in this implementation. Verify every extracted value against the original prescription.
- This is local browser storage only; it does not sync across devices or replace clinical review.
