# Google Analytics 4 and AdSense configuration — Release 4.6.3
Build date: 2 December 2026

## Google Analytics 4
- Measurement ID retained: `G-3FP8R0NDZN`.
- The GA4 Google tag is included in the HTML pages.
- No Google Tag Manager container snippet is included in these archives. A private GTM workspace/configuration is not part of the ZIP files.
- Avoid adding a second GA4 implementation through GTM unless the direct Google tag is intentionally removed, or page views/events may be duplicated.
- Verify with Tag Assistant and GA4 Realtime after deployment; ZIP checks cannot confirm incoming analytics events.

## Google AdSense
- Publisher ID retained: `ca-pub-2666698676518429`.
- `ads.txt` retains: `google.com, pub-2666698676518429, DIRECT, f08c47fec0942fa0`.
- Auto Ads loader is included on `articles.html` (Learning Centre) only.
- The loader is intentionally absent from `index.html`, quiz flow, About, Contact, Privacy and Terms pages. This keeps ads out of the home/quiz controls in this release.
- There is no manually coded ad unit in the quiz interface.
- Google, not the app code, determines site eligibility, ad serving, ad inventory and policy review.

## Before requesting or repeating review
1. Confirm the deployed public site is reachable over HTTPS.
2. Check `https://quizmaster-liard-five.vercel.app/ads.txt` returns the exact publisher record.
3. Confirm AdSense Sites lists the same canonical domain that is deployed.
4. Check that Google can crawl the Learning Centre and other public pages; do not block the crawler in `robots.txt`.
5. Review the articles for originality, usefulness, factual accuracy, clear sourcing and sufficient depth. A count of articles alone does not guarantee approval.
6. Confirm the account and payee meet Google's eligibility rules and the correct adult account holder is responsible where required.
7. After deployment, use Tag Assistant and GA4 Realtime to test analytics. Do not infer tracking success from the presence of the script alone.

## Scope
This document records source-code configuration only. It cannot guarantee AdSense approval, ad fill, GA4 event collection, or the correctness of private account settings.
