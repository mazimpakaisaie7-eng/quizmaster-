# Quiz Master Rwanda — Release 4.7.0 audit
Build date: 20 December 2026
Basis: user-supplied Main and AI Backend Preview ZIP archives, plus the supplied 4.7.0 archive.

## Release content
- 859 bilingual quiz records (20 new questions added to the 839-question bank).
- 36 bilingual Learning Centre articles (14 new articles added to the 22-article collection).
- 16 structured lessons (8 new modules added to the 8 existing modules).
- 100 road-sign illustrations and four road-scene images preserved.
- New crawlable static HTML page for each Learning Centre article.
- New `learning-library.html` index with direct links to all article pages.
- New `editorial-policy.html` documenting sourcing, corrections, independence and limitations.
- Pi authentication and `/api/pi/verify` retained from the Main production archive.

## Google/AdSense changes
- Removed the AdSense loader from `index.html` (quiz/home screen).
- Added the loader to `articles.html` and the static educational article pages only.
- Kept ads away from quiz controls, answers, results, Pi sign-in and legal/utility pages.
- Corrected the Privacy Policy to match actual ad-loader placement.
- Updated `ads.txt` publisher record was preserved.
- Rebuilt sitemap to include 36 crawlable article URLs, the library and editorial standards page.
- Updated Google setup documentation and the low-value-content preparation checklist.

## Update and offline behaviour
- Service-worker cache version updated to 4.7.0.
- Added library, editorial standards and static lesson pages to the app shell.
- Network-first strategy retained for HTML, JSON, JavaScript and CSS, with cached fallback when offline.
- Service worker continues to use `skipWaiting()` and `clients.claim()`.
- Public content pages register/check the service worker so users opening those pages directly also receive update checks.

## Automated checks intended for this build
The release validation script checks:
- ZIP integrity.
- JSON parsing and bilingual schema consistency.
- Unique question and article IDs.
- Four answer options and answer membership.
- English/Kinyarwanda answer values and option arrays.
- Presence of all referenced sign and scenario assets.
- Static article count and sitemap URL count.
- AdSense loader placement and ads.txt publisher record.
- Relative HTML asset and internal-link references.
- JavaScript syntax where Node.js is available.

## Factual and legal limitations
- Law No. 014/2026 is linked to the Official Gazette. This package does not claim to be legal advice or a certified interpretation. Legal questions should be checked against the complete law and implementing orders.
- Road-sign illustrations are educational examples; this is not represented as a certified complete Rwanda sign catalogue.
- New general-knowledge lessons link to recognised sources. Automated checks cannot prove all factual statements or translation nuance; human review remains necessary.
- No live Vercel deployment, Pi Browser test, Tag Assistant session, GA4 Realtime test, AdSense Policy Centre review or Google approval occurred during ZIP preparation.

## AdSense outcome
This release improves content depth, originality signals, crawlability, navigation, source transparency and ad placement separation. It cannot guarantee approval, monetisation speed, ad serving or revenue. Google makes the final decision based on the live site, traffic, content, account and current policies.
