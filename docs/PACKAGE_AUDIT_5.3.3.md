# RoadWise Rwanda 5.3.3 — package audit

## Verified in this archive
- 577 quiz questions; all records are categorized as `traffic`.
- 100 illustrated road-sign records.
- 25 structured road-safety lessons and 30 Learning Centre articles are declared in the package inventory.
- The Pi sign-in controls occur once and are contained inside the Menu dropdown.
- `pi-auth.js` calls the same-origin `/api/pi/verify` route.
- `api/pi/verify.js` is included and implements POST-only verification against Pi's `/v2/me` endpoint.
- Service-worker cache version updated to `roadwise-rwanda-road-safety-5.3.3`.
- Google Analytics, AdSense publisher loader and `ads.txt` are retained.

## Pi sign-in boundaries
Pi sign-in remains optional. It requests the `username` scope and does not implement payments, paid access, wallet interaction or transactions. The server route does not store or log access tokens. Actual authentication still depends on the Pi SDK, Mainnet Developer Portal configuration, Vercel deployment and a real Pi Browser test.

## Google services
The GA4 tag and AdSense publisher configuration are preserved. This package cannot guarantee AdSense approval, ad serving, search ranking or revenue.

## Before live deployment
1. Back up the current repository and live branch.
2. Confirm the Vercel project deploys this repository root and includes the `api/` directory.
3. Wait for a successful production deployment.
4. Test all languages, quizzes, signs, lessons, privacy pages, offline behavior and Pi sign-in in Pi Browser.
5. Check `/api/pi/verify` only through the app's normal sign-in flow; never share access tokens.
6. Check GA4 Realtime and the AdSense Policy Centre.
