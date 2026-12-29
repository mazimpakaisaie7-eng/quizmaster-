# RoadWise Rwanda — Rwanda Road Traffic Academy 5.4.0

A mobile-friendly, trilingual road-safety learning PWA focused exclusively on road rules, traffic signs and safer road use.

## Learning content
- 577 original road-safety quiz questions in English and Kinyarwanda.
- 54 questions have complete French translations; French quiz mode uses only these fully translated questions.
- 100 illustrated road signs with English, Kinyarwanda and French names and explanations.
- 26 structured road-safety and road-law lessons in English, Kinyarwanda and French.
- 31 original Learning Centre articles in all three languages, with explanations, key points, learning objectives, practical activities and reflection questions.
- Road-sign practice, road-scene practice, timed mock examinations, answer review and locally saved progress.

- New trilingual learning guide based on Rwanda Law No. 014/2026 of 06/03/2026, published 10/03/2026.

## Main features
- Simple mobile-first home screen and clear language selection.
- English, Kinyarwanda and French content.
- Optional Pi sign-in; learning and quizzes remain available without Pi sign-in.
- Offline-capable Progressive Web App with automatic cache-version updates.
- Privacy, Terms, About, Contact and Editorial Policy pages.

## Google services retained
- Google Analytics 4: `G-3FP8R0NDZN`.
- AdSense publisher: `ca-pub-2666698676518429`.
- `ads.txt`: `google.com, pub-2666698676518429, DIRECT, f08c47fec0942fa0`.
- Existing AdSense loader on public learning pages. Ad placement and Auto Ads settings remain controlled in the AdSense account.

## Important AdSense guidance
Original educational content, clear navigation, useful lessons and accurate policy pages can support site quality, but no ZIP can guarantee approval, ad serving or revenue. Never encourage ad clicks, create artificial traffic, or place ads so they resemble navigation, quiz answers or controls. Review the AdSense Policy Centre after deployment.

## Deploy
1. Back up the current GitHub repository.
2. Upload the ZIP contents to the repository root on the `main` branch.
3. Allow Vercel to finish the production deployment.
4. Test all three languages, quizzes, signs, articles, Pi sign-in in Pi Browser, privacy pages, `/ads.txt`, `/robots.txt` and `/sitemap.xml`.
5. Check GA4 Realtime and the AdSense Policy Centre.

See `docs/GITHUB_UPLOAD_RW.md`, `docs/GITHUB_CLEANUP_RW.md`, `docs/GOOGLE_SETUP.md` and `docs/PI_INTEGRATION.md` for instructions.


## Release 5.3.3 notes
- Moved the optional Pi Network sign-in panel into the Menu dropdown; ordinary learning remains available without signing in.
- Added a same-origin Vercel API route at `/api/pi/verify` to validate the Pi access token against Pi's `/v2/me` identity endpoint.
- Updated the service-worker cache version so deployed browsers can fetch the revised interface and API client.
- Preserved the road-safety learning content, Google tags and policy pages.

## Pi verification route
This release includes `api/pi/verify.js`. It accepts POST requests only, reads the Pi access token from the Authorization header, validates it with the official Pi `/v2/me` endpoint, and returns only the verified UID and username. It does not store or log access tokens. Pi sign-in is optional; ordinary learning remains available without it. Confirm Mainnet app URL/domain settings in the Pi Developer Portal and test from Pi Browser after deployment.

No ZIP can guarantee Google AdSense approval, ad serving or revenue. Check the live pages, policies,
ads.txt, Google account status and applicable privacy requirements before requesting another review.


## 5.4.0 release notes
- Updated the home screen to a clean orange, white and green road-academy design.
- Added a trilingual, Official Gazette-based guide to Law No. 014/2026.
- Added the new law guide to the lesson and article libraries and the offline app shell.
- Improved French-language support in the free local Study Assistant.
- Removed accidental archive noise and duplicate root-level road-sign SVG files; canonical artwork remains in `road-signs/`.
- Preserved Pi sign-in in the Menu, Google Analytics 4, the AdSense publisher loader and `ads.txt`.

The local Study Assistant searches reviewed app content. It does not call a paid AI API and should not be described as unrestricted generative AI.
