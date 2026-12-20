# Google Analytics and AdSense code audit — 4.7.1

Build date: 20 December 2026.

## GA4
- Measurement ID retained: `G-3FP8R0NDZN`.
- GA4 tag is included on the main public pages and static lesson pages.
- The private Google Tag Manager workspace is not part of this ZIP. Do not add a second GA4 tag through GTM unless the direct tag is intentionally removed, or duplicate page views may result.
- Verify live events with Tag Assistant and GA4 Realtime after deployment.

## AdSense
- Publisher ID: `ca-pub-2666698676518429`.
- `ads.txt` contains the publisher record.
- AdSense loader appears on `articles.html` and static content pages under `learning/` only.
- It is intentionally absent from `index.html` and all quiz screens, About, Contact, Privacy, Terms, Editorial Standards, `learning-library.html` and `offline.html`.
- No ad slots are placed beside quiz answers, buttons, results, or Pi authentication controls.
- Google independently decides whether to approve the site, serve ads and select placements.

## Critical post-deployment checks
- Verify `ads.txt`, `robots.txt`, sitemap and canonical URLs return the intended public files.
- Confirm AdSense lists the same canonical domain.
- Confirm the Policy Centre has no unresolved site/account issue.
- Review content quality, originality, source links, translations, rights and navigation.
- Verify GA4 live collection using Google tools.
- Check regional consent requirements and configure a suitable consent mechanism where required.

The code audit does not prove AdSense eligibility or approval.
