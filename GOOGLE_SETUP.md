# Google setup and AdSense readiness — Quiz Master Rwanda 4.7.1

## Current code configuration
- GA4 measurement ID: `G-3FP8R0NDZN`.
- AdSense publisher ID: `ca-pub-2666698676518429`.
- `ads.txt`: `google.com, pub-2666698676518429, DIRECT, f08c47fec0942fa0`.
- AdSense loader is limited to content pages: `articles.html` and the static educational pages in `learning/`.
- The loader is not present on the quiz homepage, quiz screens, utility pages, legal pages, editorial policy, library index or offline fallback.
- No manually coded ad slots are embedded beside quiz answers or navigation controls.

## Why content pages only
Google's publisher policies prohibit ads on non-content pages and prohibit deceptive placements that can be mistaken for navigation or controls. The app therefore keeps advertisements away from quiz controls, results, sign-in and utility screens. Google chooses whether ads appear and where eligible formats are placed; Auto Ads settings remain account-side.

## Before requesting review
1. Deploy this release to the exact canonical domain listed in AdSense.
2. Open `https://quizmaster-liard-five.vercel.app/ads.txt` and confirm it returns HTTP 200 with the publisher record above.
3. Open `https://quizmaster-liard-five.vercel.app/robots.txt` and `https://quizmaster-liard-five.vercel.app/sitemap.xml`; ensure both are publicly accessible.
4. Open the Learning Centre and several static lesson URLs in a private browser window. Confirm text, translations, sources and navigation load without requiring a sign-in.
5. Test the homepage and quiz on a phone. Confirm no AdSense script or ad is placed among quiz answers, controls, results or Pi sign-in.
6. In AdSense, confirm the site is added, the correct domain is selected, the site review status is understood and Auto Ads/page exclusions are configured deliberately.
7. Review the AdSense Policy Centre and fix any account/site-specific issues before requesting another review.
8. Use Tag Assistant and GA4 Realtime after deployment to verify actual tag activity. A tag in source code is not proof of analytics collection.
9. Confirm that all text, illustrations, audio and other assets are original, licensed or otherwise authorised for use.

## Low-value-content preparation
This release adds original bilingual lessons with definitions, explanatory paragraphs, learning objectives, key points, practical activities, reflection prompts and further-reading sources. Static HTML lesson URLs are included in the sitemap so crawlers can access the actual lesson text without relying only on client-side rendering.

A larger article count is not a guarantee of approval. Read every lesson and translation, remove anything inaccurate or repetitive, ensure the site has genuine users and useful navigation, and keep the content maintained.

## Age and account eligibility
The AdSense publisher/payee must meet Google's eligibility requirements, including the minimum age requirement. A person under 18 must not misstate their age or use another person's identity. Where Google permits a parent or guardian to manage the account, that adult must use their own eligible Google Account and take responsibility for the publisher/payee relationship.

## Official references
- AdSense site readiness: https://support.google.com/adsense/answer/7299563
- Common disapproval reasons: https://support.google.com/adsense/answer/81904
- AdSense program policies: https://support.google.com/adsense/answer/48182
- Publisher policies and restrictions: https://support.google.com/adsense/answer/10008391

## Limitations
A ZIP archive cannot submit an AdSense review, configure private account settings, prove a live crawl, validate traffic quality or guarantee approval, monetisation or revenue. Those checks must be completed after deployment in the publisher account.
