# RoadWise Rwanda 5.3.2 — Package audit

## Verified in the supplied 5.3.1 ZIP
- 577 quiz questions; no duplicate question IDs found.
- All 577 questions had English and Kinyarwanda explanations in the checked fields.
- 54 questions had complete French question/options/answer/explanation fields.
- 100 road-sign records.
- 25 structured lessons and 30 Learning Centre articles in three languages.
- Privacy Policy, Terms, ads.txt, GA4 tag `G-3FP8R0NDZN`, AdSense publisher
  `ca-pub-2666698676518429`, Pi sign-in frontend and service worker were present.
- The source ZIP nested project files under `quizmaster--main/`; this ZIP places them at archive root.
- Six sitemap URLs pointed to missing standalone lesson pages. They now use the article detail route
  supported by `articles.html#article=<id>`.

## Important limitation: Pi server verification
`pi-auth.js` calls `/api/pi/verify`, but the supplied ZIP did not contain an `api/` directory or
`vercel.json`. The server-side verification route is not verified or bundled. Before deploying over
an existing repository, preserve the working `/api/pi/verify` implementation and its environment
variables from the current project. Do not replace it with a mock response.

## Google services
The source package contained the GA4 tag, AdSense publisher loader and `ads.txt`; these were preserved.
This package cannot guarantee AdSense approval, ad serving, search ranking or revenue.

## Before live deployment
1. Back up the current repository and live branch.
2. Preserve Vercel API routes, environment variables and project settings.
3. Test all three languages, quizzes, answer review, signs, lessons, Pi sign-in in Pi Browser,
   offline mode and automatic updates.
4. Check Privacy Policy, Terms, About, Contact and Editorial Policy pages.
5. Test on Android and desktop before requesting an AdSense review.
