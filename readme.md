# Quiz Master Rwanda — v4.6.0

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
- Existing Google Analytics 4 measurement ID `G-3FP8R0NDZN` and AdSense publisher integration retained.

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


## Smart Study Helper — v4.6.2

The built-in Smart Study Helper searches the app's local questions, articles, road-sign catalogue and road-safety lessons. It does not call OpenAI or another paid AI API, does not require an API key, and can work offline after its learning files have been cached. It retrieves relevant learning material; it is not a free-form generative AI system and does not replace current official traffic laws or instructions.
