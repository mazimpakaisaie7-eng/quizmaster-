# Pi Network Integration — Quiz Master Rwanda
Release: 4.6.3 — Testnet preview build

## Implemented in this archive
- Official Pi SDK loaded from `https://sdk.minepi.com/pi-sdk.js`.
- `Pi.init({ version: "2.0", sandbox: true })` for a Testnet Developer Portal app.
- Optional Pi authentication requesting the `username` scope only.
- Server-side token verification through `GET https://api.minepi.com/v2/me`.
- Vercel function: `POST /api/pi/verify`.
- Basic quiz access remains available without Pi sign-in.
- No payment flow, paid access, wallet interaction or Pi transaction is implemented.

## Required to test this branch
1. Use a separate Testnet app in Pi Developer Portal.
2. Configure the exact preview URL for that Testnet app.
3. Keep `sandbox: true` (this archive does).
4. Open the preview URL inside Pi Browser and test authentication.
5. Do not use this Testnet archive as the production Mainnet deployment.

## Security and listing boundary
- Never put a Pi Server API Key or wallet private key in frontend code or a public ZIP.
- The current `/v2/me` identity check validates the user's access token and does not use a Server API Key.
- This archive cannot complete Developer KYC, URL verification, app checklist items or listing approval.
- The app has no payment functionality. Do not claim Pi-only transactions or paid Pi services.
- The Learning Centre includes official source links; keep external links only where necessary and expect Pi to review them.
