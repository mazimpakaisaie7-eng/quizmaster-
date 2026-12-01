# Quiz Master Rwanda — Release 4.6.0 audit

Build date: 30 November 2026  
Base archive: user-supplied `quizmaster--main.zip` with the prior integrated Road Signs module retained.

## Release contents

- **100 illustrated road-sign examples** in a searchable, category-filtered encyclopedia.
- Categories: warning, prohibitory, mandatory, information, road markings and traffic signals.
- Each sign has English and Kinyarwanda names, meaning and safe-response guidance.
- **8 bilingual road-safety lessons**, including a Rwanda-law orientation.
- **16 photo-based road-scene practice questions** with original generated scene illustrations.
- **200 bilingual sign questions** with matching SVG sign illustrations.
- 10-question sign practice with immediate feedback.
- 16-question road-scene practice.
- 30-question road-safety mock exam with a 30-minute timer, 70% practice pass indicator and full answer review.
- Local progress for signs studied, best sign-practice score and best mock-exam percentage.
- Preserved the original 623 questions and 22 bilingual Learning Centre articles.
- Combined question bank: **839 records** (513 traffic/road-safety; 326 general knowledge).
- Updated responsive dark Road Safety Academy interface, search and category filters.
- Updated service-worker cache to 4.6.0 with all sign SVGs, scene images and learning data for offline availability after successful installation.
- Preserved the existing main quiz engine, general knowledge content, Learning Centre, optional Pi sign-in, GA4 and existing site pages.

## Rwanda legal context used

The Rwanda-law lesson references Law No. 014/2026 of 6 March 2026:
- Article 1: purpose includes preventing road traffic accidents.
- Article 4: vehicles use the right-hand side of the road in Rwanda.
- Article 5: road traffic signs are included among road traffic rules.
- Article 6(3): directions from an investigator or authorised officer supersede road traffic signs or signals in that situation.

Official Gazette:
https://police.gov.rw/uploads/tx_download/OG_n___Special_of_10.03.2026__Ikoreshwa_ry_umuhanda.pdf

Rwanda Standards Board reference:
RS 312:2016 — Road traffic safety — Traffic control devices — Requirements:
https://portal.rsb.gov.rw/webstore_view.php?i=NDg2NThGQmtOd1ozQTNw

## Important content scope

The 100 sign drawings are original learning illustrations representing common international sign concepts. They are **not a complete official catalogue of every Rwanda sign**, and they are not certified reproductions of RS 312. Sign designs, supplementary plates, restrictions and legal effects can differ by country and road authority. The app tells learners to follow the sign installed on the road and current official instructions.

The four road-scene images are original generated educational illustrations. They are not photographs of specific real intersections or official exam questions. The road-safety mock test draws from the traffic category in `questions.json`; it is a practice assessment, not an official driving examination, licence or guarantee of passing.

## Automated checks performed

- ZIP integrity.
- JSON parsing: `questions.json`, `road-signs.json`, `road-lessons.json`, `articles.json`, `manifest.webmanifest`.
- Unique question IDs and answer-option matching.
- Four English and four Kinyarwanda options per question.
- Local question-image and sign-image references exist.
- SVG XML parsing.
- JavaScript syntax: `questions.js`, `road-signs.js`, `pi-auth.js`, `service-worker.js`, `api/pi/verify.js`.
- No duplicate IDs in `index.html`; local references resolve.
- Service-worker precache includes all 100 sign SVGs, four scene images and both new learning data files.

## Not certified by static checks

A static archive audit cannot guarantee 100% runtime behaviour across all phones/browsers, live Pi authentication, Google AdSense approval, or official driving-test equivalence. Deploy to a Vercel preview and test on the target phone before replacing the production deployment.


## Release 4.6.1 visual update (1 December 2026)

- Refined the interface to a white and green learning palette with technology blue accents.
- Kept black/dark text for readability and reserved red for error/wrong-answer states.
- Updated compact mobile home quick links and cache version to 4.6.1.
- No AI service/API credentials or new paid features are included in this visual-only release.
- The existing 4.6.0 learning content and Pi/GA4/AdSense integrations are retained; live provider behaviour still requires deployment testing.
