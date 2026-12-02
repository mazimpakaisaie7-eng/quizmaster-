# Quiz Master Rwanda — Release 4.6.3 audit
Build date: 2 December 2026
Basis: user-supplied Main and AI Backend Preview ZIP archives.

## Integrated release
- Preserved the Main branch's green/white/blue interface and existing quiz engine.
- Integrated the Branch's offline Smart Study Helper UI and script into Main.
- Restored all 100 `road-signs/*.svg` images and four `road-scenarios/*.webp` images in both archives.
- Preserved the 839-question bilingual question bank, 22 Learning Centre articles, 8 road-safety lessons and 100-sign catalogue.
- Kept optional Pi authentication and the server-side `/api/pi/verify` route.
- Updated service-worker cache version to 4.6.3.
- Kept the AdSense loader on `articles.html` only; removed it from home, quiz, about, contact, privacy and terms pages so Auto Ads are not loaded on those pages.

## Checks performed on the supplied and rebuilt archives
- ZIP integrity checked.
- JSON parsed: questions, articles, road-sign catalogue, road-safety lessons and web manifest.
- Question bank: 839 records; 513 traffic and 326 general; IDs unique; English and Kinyarwanda answer values match their option lists.
- Road-sign catalogue: 100 records; all 100 referenced SVG assets present.
- Road-scene assets: four present.
- JavaScript files passed Node.js syntax checks.
- Local HTML file references checked; one template-generated `${escapeHTML(url)}` reference in `articles.html` is intentionally generated at runtime and is not a missing static file.
- Main HTML element IDs checked for duplicates.
- Smart Study Helper UI, script and service-worker cache entry checked.
- Canonical Pi verifier retained at `api/pi/verify.js`; accidental root-level duplicate `verify.js` removed.

## Pi Network: code readiness vs portal approval
The code initializes the Pi SDK with `version: "2.0"` and `sandbox: false`, requests the `username` scope, and sends the access token to the same-origin server verifier, which checks it with Pi's `/v2/me` endpoint. Basic learning remains available without signing in.
Before listing, the developer must still verify the exact production URL in the Pi Developer Portal, complete developer KYC and the app checklist, and test authentication inside Pi Browser. The app currently has no payment feature; do not claim Pi-only transactions or a payment capability. No source archive can complete portal actions or guarantee listing approval.

## Google AdSense: code readiness vs approval
The publisher loader is retained on the Learning Centre page and `ads.txt` retains the publisher record. The homepage and quiz pages do not load AdSense, so Auto Ads cannot be placed there by this code. Google still decides site eligibility, ad serving, policy compliance and review outcome. The site needs useful original content, clear navigation, accessible pages and all rights for text/images/audio. The 22 bilingual articles and 8 lessons are present, but a human content review is still needed to verify depth, accuracy, originality, citations and Rwanda legal currency.

## Known limitations / manual verification required
- No live browser automation, Pi Browser sign-in, Vercel deployment, Developer Portal action, AdSense review, Tag Assistant or GA4 realtime test was possible from these ZIP files.
- `G-3FP8R0NDZN` is retained as the GA4 measurement ID in the HTML; private GTM container configuration is not included in either ZIP.
- Pi SDK and Google services require network access. The offline Smart Study Helper uses local files and is not a free-form generative AI.
- The 100 sign illustrations are educational international examples, not a certified complete Rwanda sign catalogue.
- Test the generated preview on a phone and in Pi Browser before replacing production Main.

## AdSense account age requirement
Google requires an AdSense publisher to be at least 18. If the site operator is under 18, a parent or guardian must apply using their own Google Account and be the responsible payee. Do not enter a false birth date or use another person's identity without their permission.

## Branch-specific Pi environment
This archive uses `sandbox: true` and is intended only for a separately configured Testnet Developer Portal app and preview URL. The production Main archive uses `sandbox: false`. Do not deploy this branch as the Mainnet production build.
