# RoadWise Rwanda — Road Safety Edition 5.3.1

A mobile-friendly, trilingual road-safety learning PWA focused exclusively on road rules, traffic signs and safer road use.

## Learning content
- 577 original road-safety quiz questions in English and Kinyarwanda.
- 54 questions have complete French translations; French quiz mode uses only these fully translated questions.
- 100 illustrated road signs with English, Kinyarwanda and French names and explanations.
- 25 structured road-safety lessons in English, Kinyarwanda and French.
- 30 original Learning Centre articles in all three languages, with explanations, key points, learning objectives, practical activities and reflection questions.
- Road-sign practice, road-scene practice, timed mock examinations, answer review and locally saved progress.

## Main features
- Simple mobile-first home screen and clear language selection.
- English, Kinyarwanda and French content.
- Optional Pi Mainnet sign-in; learning and quizzes remain available without Pi sign-in.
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


## Release 5.3.2 notes
- Rebranded the visible app and PWA as RoadWise Rwanda.
- Changed the visual palette to forest green, warm amber, charcoal and warm cream.
- Tightened the mobile home layout and added a multilingual free-learning label.
- Updated the service-worker cache version for frontend updates.
- Corrected sitemap URLs that pointed to absent standalone lesson HTML pages.

## Important deployment check
This ZIP does **not** contain the Pi server verification endpoint referenced by `pi-auth.js`
(`/api/pi/verify`). Preserve the existing verified server route and its required environment
configuration from the current Vercel project before replacing repository files. Do not add a
fake endpoint or disable verification. Ordinary learning should remain available without Pi sign-in.

No ZIP can guarantee Google AdSense approval, ad serving or revenue. Check the live pages, policies,
ads.txt, Google account status and applicable privacy requirements before requesting another review.
