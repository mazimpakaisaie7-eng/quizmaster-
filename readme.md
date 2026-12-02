# Quiz Master Rwanda — v4.6.3

Bilingual learning and quiz Progressive Web App for road safety, road signs and general knowledge.

## This release

- 100 illustrated road-sign examples with search and category filters.
- 8 structured road-safety lessons in English and Kinyarwanda.
- 200 new bilingual sign questions with matching SVG illustrations.
- 16 photo-based road-scene questions with original generated illustrations.
- 10-question sign practice with immediate feedback.
- 16-question road-scene practice.
- 30-question road-safety mock exam with a 30-minute timer and full answer review.
- Local progress for signs studied, best practice score and best mock-exam percentage.
- Preserves the original 623 questions and 22 bilingual Learning Centre articles.
- Total question bank: 839 records (513 traffic/road safety; 326 general knowledge).
- Optional Pi sign-in; the basic quiz remains usable without signing in.
- GA4 measurement ID `G-3FP8R0NDZN` retained; AdSense Auto Ads loader is limited to the Learning Centre.

## Main files

| File | Purpose |
|---|---|
| `index.html` | Main app and Road Safety Academy interface |
| `questions.json` | 839 bilingual quiz records |
| `questions.js` | Existing main quiz engine |
| `road-signs.json` | 100-sign catalogue |
| `road-signs/` | Original SVG sign illustrations |
| `road-scenarios/` | Four generated road-scene illustrations |
| `road-lessons.json` | 8 bilingual road-safety lessons |
| `road-signs.js` | Sign search, learning, practice, mock exam and progress |
| `ai-tutor.js` | Offline Smart Study Helper search over included learning files |
| `articles.html` / `articles.json` | Existing Learning Centre |
| `pi-auth.js` / `api/pi/verify.js` | Optional Pi authentication |
| `service-worker.js` | PWA offline cache |
| `AUDIT_REPORT.md` | Audit results and limitations |

## Deploy to the existing Vercel project

1. Extract the archive.
2. Upload the contents of `quizmaster--main/` to the root of the existing GitHub repository.
3. Commit to the intended branch and wait for Vercel's preview deployment.
4. Test the preview on a phone before promoting it to production.
5. If the app was previously installed, close it fully and reload after the service worker updates. If needed, clear the site's cached data in the browser.

Do not delete the existing GitHub repository or Vercel project.

## Official and standards references

- Rwanda Law No. 014/2026 of 06/03/2026, Official Gazette of 10/03/2026: https://police.gov.rw/uploads/tx_download/OG_n___Special_of_10.03.2026__Ikoreshwa_ry_umuhanda.pdf
- Rwanda Standards Board RS 312:2016, Road traffic safety — Traffic control devices — Requirements: https://portal.rsb.gov.rw/webstore_view.php?i=NDg2NThGQmtOd1ozQTNw

## Content scope and disclaimer

The 100 sign illustrations are original educational drawings of common international sign concepts. They are not a complete official Rwanda sign catalogue and are not certified reproductions of the full Rwanda Standard. The four road-scene images are generated illustrations, not photographs of actual named locations. Sign designs and legal effects can vary by jurisdiction. Learners must follow the actual signs installed on the road, current local law and instructions from authorised officers.

Mock tests are practice assessments, not official driving examinations or guarantees of passing. Static source checks cannot guarantee every runtime scenario, Pi platform approval, AdSense approval or compatibility with every phone/browser. Test a Vercel preview on the target device before production deployment.


## Release 4.6.3 integration notes

- Integrated the offline Smart Study Helper into the green/white/blue Main interface.
- Restored the complete `road-signs/` SVG asset directory and road-scene assets in both archives.
- Updated the service-worker cache to 4.6.3 and included the offline helper script.
- Kept Pi sign-in optional; the app remains usable without Pi Browser authentication.
- AdSense Auto Ads loader is retained on the Learning Centre only. It is removed from the homepage, quiz interface, and policy/contact pages to avoid ads beside quiz/navigation controls. This is a code-level placement choice; final ad delivery and review remain controlled by Google.
- The Smart Study Helper is a local search/retrieval feature over the app's learning files. It is not a generative AI service and needs no API key.


## Branch archive — Testnet preview
This branch archive uses `sandbox: true` in `pi-auth.js` and is intended for a separately registered Testnet preview URL. It contains the same integrated offline Smart Study Helper and road-safety assets as the Main release. It is not the production Mainnet archive.
