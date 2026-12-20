# Road Safety Academy — v4.6.4

A bilingual (English/Kinyarwanda) learning module inside Quiz Master Rwanda.

## Learning content

- 100 illustrated road-sign examples with search and category filters.
- 8 structured bilingual road-safety lessons.
- 16 photo-based road-scene practice questions using original generated illustrations.
- 10-question illustrated sign practice with immediate feedback.
- 16-question road-scene practice.
- 30-question road-safety mock exam, 30-minute timer, 70% practice pass indicator, review and local progress.

## Existing learning retained

- Original 623 questions retained and 216 new road-sign/scene questions added, for 839 total.
- Existing general knowledge category retained.
- Existing 22 bilingual Learning Centre articles retained.
- Optional Pi sign-in remains optional; basic quiz access remains available without signing in.

## Rwanda legal references

- Law No. 014/2026 of 06/03/2026, Official Gazette of 10/03/2026: Article 1, Article 4, Article 5 and Article 6(3).
- Rwanda Standards Board, RS 312:2016, Road traffic safety — Traffic control devices — Requirements.

The 100 sign illustrations are original learning drawings and common international examples. They are not an official exhaustive Rwanda sign catalogue and are not certified reproductions of RS 312. The four road-scene images are generated educational illustrations, not photographs of actual named locations. The complete current law, Ministerial Orders and applicable standards should be consulted for legal decisions.

## Deployment

1. Extract the ZIP.
2. Upload the contents of `quizmaster--main/` to the existing GitHub repository root on the intended branch.
3. Allow Vercel to deploy a preview.
4. Open the preview on a phone and test sign search, sign details, Kinyarwanda/English, sign practice, road-scene practice, mock exam, review, Learning Centre and optional Pi sign-in.
5. Only promote the preview after those checks pass.

## Key files

- `index.html` — app interface and Road Safety Academy layout.
- `road-signs.json` — sign catalogue.
- `road-signs/` — 100 original SVG sign illustrations.
- `road-scenarios/` — four original generated scene illustrations.
- `road-lessons.json` — bilingual structured lessons.
- `road-signs.js` — search, study, practice, mock exam and progress logic.
- `questions.json` — 839-question bank.
- `service-worker.js` — PWA offline cache.
- `AUDIT_REPORT.md` — audit scope and limitations.


## Release 4.6.1 visual update (1 December 2026)

- Refined the interface to a white and green learning palette with technology blue accents.
- Kept black/dark text for readability and reserved red for error/wrong-answer states.
- Updated compact mobile home quick links and cache version to 4.6.1.
- No AI service/API credentials or new paid features are included in this visual-only release.
- The existing 4.6.0 learning content and Pi/GA4/AdSense integrations are retained; live provider behaviour still requires deployment testing.


## Release 4.6.4 integration (2 December 2026)

- Integrated the offline Smart Study Helper into the Main interface.
- The helper searches questions, articles, road signs and lessons already included in the app; it does not use a generative AI API.
- Restored the complete road-sign SVG directory in the Testnet preview archive as well as Main.
- Updated the PWA cache version to 4.6.4.
- Main uses Pi Mainnet configuration (`sandbox: false`); the separate preview archive uses Testnet (`sandbox: true`).
- AdSense Auto Ads loader is limited to the homepage; it is not loaded on the Learning Centre. Google controls eligible placements within the homepage.
