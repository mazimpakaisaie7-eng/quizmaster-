# Pi Network Integration — RoadWise Rwanda
Release: 5.3.3 — production/Mainnet build

## Implemented in this archive
- Official Pi SDK loaded from `https://sdk.minepi.com/pi-sdk.js`.
- `Pi.init({ version: "2.0", sandbox: false })` for the production/Mainnet Developer Portal app.
- Optional Pi authentication requesting the `username` scope only.
- Road-safety lessons and quizzes remain available without Pi sign-in.
- Server-side token verification through `GET https://api.minepi.com/v2/me`.
- Vercel function included in this release: `api/pi/verify.js` (`POST /api/pi/verify`).
- Access tokens are sent in an Authorization header and are not intentionally persisted in browser storage or logged.
- Basic quiz access remains available without Pi sign-in.
- No payment flow, paid access, wallet interaction or Pi transaction is implemented.

## Required before Mainnet use
1. Register/configure a separate Mainnet app in Pi Developer Portal.
2. Set its production App URL to the exact deployed HTTPS URL and complete domain verification.
3. Confirm the deployed code uses `sandbox: false` (this archive does).
4. Complete Developer KYC and all required Developer Portal checklist steps.
5. Open the exact production URL inside Pi Browser and test sign-in with a real Pioneer account.
6. Check Vercel function logs if verification fails. Never copy or share access tokens.
7. Confirm the listing details accurately describe the current app.

## Important Testnet distinction
A Testnet Developer Portal app must use the Testnet build, where `Pi.init` uses `sandbox: true`. Do not use this Mainnet archive with a Testnet-only Portal app. Use the separate `quizmaster--ai-backend-preview.zip` for Testnet preview testing, and configure that preview URL in its own Testnet app.

## Listing declarations and boundaries
- Pi authentication is implemented as an optional sign-in. No email or third-party login provider is implemented.
- The app currently has no transactions. Do not claim Pi-exclusive transactions or paid Pi functionality.
- No PiOS licensing or PiOS repository claim is made.
- The Learning Centre includes links to official educational/legal sources; Pi may review external links under its external-redirection rules. Keep them only where needed as authoritative references.
- Pi SDK integration in code does not complete Developer KYC, URL ownership, app checklist, wallet setup, or listing review.

## Security
- Never put a Pi Server API Key or wallet private key in frontend code or a public ZIP.
- The current `/v2/me` identity check validates the user's access token and does not use a Server API Key.
- If payments are added later, implement the full server-side approve/complete lifecycle, protect the Server API Key, and test in Sandbox before Mainnet.

## Official documentation
- Mainnet Listing Requirements: https://developers.minepi.com/docs/build-first-app/MainnetListing
- Production App Access: https://developers.minepi.com/docs/build-first-app/Production
- Authentication: https://developers.minepi.com/docs/authenticate-user/Authentication
- Platform API: https://developers.minepi.com/docs/api-reference/Platform
- Register Your App: https://developers.minepi.com/docs/build-first-app/RegisterApp
