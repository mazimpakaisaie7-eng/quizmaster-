# Quiz Master Rwanda — Release 4.7.1

A bilingual English/Kinyarwanda educational website and PWA focused on road safety and general knowledge.

## Content included
- 859 bilingual quiz questions (traffic and general knowledge).
- 36 bilingual Learning Centre articles with original explanations, learning objectives, key points, activities, reflection prompts and source links.
- 16 structured learning modules.
- 100 road-sign learning illustrations and four road-scene images.
- Interactive quiz practice, explanations, local progress storage and offline support.
- Static crawlable lesson pages under `learning/`, plus `learning-library.html`.
- `editorial-policy.html` explains source selection, correction requests, editorial independence and limitations.

## Important road-law note
The road-law learning material links to Rwanda's Official Gazette publication of Law No. 014/2026. Always check the complete current law and any implementing orders before relying on a legal requirement. The illustrated sign catalogue is a learning aid and is not represented as a certified complete national catalogue.

## Update behaviour
The service worker cache is versioned `4.7.1`. HTML, JSON, JavaScript and CSS use a network-first strategy with cached fallback for offline use. A new service worker activates promptly, claims open pages and causes an existing controlled page to reload once when the new worker takes control. The homepage and content pages check for a new worker on visits.

## Google Analytics and AdSense
- GA4 Measurement ID: `G-3FP8R0NDZN`.
- AdSense publisher ID retained: `ca-pub-2666698676518429`.
- `ads.txt` retains the publisher record.
- AdSense loader is intentionally present only on the interactive Learning Centre and static educational lesson pages.
- The loader is absent from the quiz homepage, quiz screens, About, Contact, Privacy, Terms, Editorial Standards, library index and offline page.
- Auto Ads must be enabled and configured in the publisher account. Google independently decides eligibility, ad serving and placements. This code cannot guarantee approval or revenue.
- The publisher/payee must meet Google's age and account eligibility requirements. An under-18 site operator must not create an account using a false date of birth or another person's identity; a parent or legal guardian must take responsibility using their own eligible account and in line with Google's rules.

## Quality and verification
See `AUDIT_REPORT.md`, `GOOGLE_TAGS_ADSENSE_AUDIT.md` and `CONTENT_REVIEW_CHECKLIST.md`. Automated checks cover file integrity, data structure, unique IDs, answer-option consistency, local links, asset references and JavaScript syntax. They do not certify every factual statement, guarantee live deployment behaviour or guarantee AdSense approval.

## Deploy
Deploy the contents of this folder as the project root on the existing Vercel project. Do not deploy the parent ZIP folder as a nested subdirectory. After deployment, test the public URL, `ads.txt`, sitemap, each static lesson, quiz flows, language switching, Pi Browser sign-in and service-worker update behaviour.
