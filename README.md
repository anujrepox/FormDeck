# FormDeck Chrome Extension (Manifest V3)

Use FormDeck on **any real website** — government portals, bank KYC forms, job applications, and more.

## How to Install in Chrome / Edge / Brave
1. Open `chrome://extensions` in your browser.
2. Turn on **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select this `extension` folder.
4. Click the **FormDeck** icon in your toolbar to open the Side Panel on any website.

## Works Standalone (No Website Needed)
Voice input, spoken replies, multilingual Clerk (`EN` / `HI` / `BN`), smart validation (Phone, Email, PAN, Aadhaar, IFSC, PIN, DOB), jargon explanations, Document Vault auto-attach, DOM Map, and Safety Review all run **locally inside Chrome** with zero login or server required.
If you later publish FormDeck to a public URL, you can optionally paste it in **⚙ Settings** to enable server-side AI OCR for ID card photos.

## Features Included
- **Clerk (Voice + Text)**: Speaks & listens in English (`EN`), Hindi (`HI`), and Bengali (`BN`), fills real webpage fields automatically, and explains confusing terms.
- **Hands-Free Voice Guide**: Asks every visible form field on the active webpage aloud and pauses safely before passwords/OTPs.
- **Scan (Webcam / Photo OCR)**: Reads Aadhaar/PAN/ID cards via webcam or photo upload inside the Side Panel and injects matching values straight into the page.
- **Docs (Local Vault & Auto-Attach)**: Save Passport Photo, Signature, Aadhaar, PAN, and Address Proof locally in IndexedDB and auto-attach them into real `<input type="file">` fields via the `DataTransfer` API (auto-resizes images to fit strict KB limits).
- **DOM Map & Review**: Lists every field detected on the page, highlights them on click, and reads filled details aloud before you enter OTP and click Submit manually.
