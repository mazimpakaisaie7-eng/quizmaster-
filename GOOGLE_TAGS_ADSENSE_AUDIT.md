# Google Analytics, Google Tag Manager and AdSense audit
Release: 4.5.2
Date: 27 November 2026

## Changes made in this ZIP

- Added the GA4 Google tag to every HTML page using measurement ID `G-3FP8R0NDZN`.
- Preserved the existing Google Tag Manager container `GTM-KQJCNKFL` and its noscript iframe.
- Preserved the AdSense loader and publisher ID `ca-pub-2666698676518429`.
- Added the existing AdSense ad unit `9045712897` to the homepage only, after the language/category/setup/Continue controls. No ad unit was added to the Learning Centre or policy pages.
- Preserved `ads.txt` with the matching publisher record:
  `google.com, pub-2666698676518429, DIRECT, f08c47fec0942fa0`
- Bumped the service-worker cache to 4.5.2 so deployed clients can fetch the updated HTML.

## Important Google Tag Manager note

The ZIP contains the GTM container ID, but it does not contain the private GTM workspace/container configuration. The GA4 tag is therefore installed directly on the site so GA4 can receive data even if the GTM workspace has not been configured.

If the GTM container already contains a GA4 Google tag or GA4 Configuration tag for `G-3FP8R0NDZN`, disable one implementation or page views/events may be counted twice. In Tag Manager, also link the GA4 destination to the container if Tag Assistant displays the message that the container was loaded by an event sent to a destination.

## Deploy and verify

1. Upload the ZIP contents to the root of the Vercel project (do not upload the ZIP file itself as the site root).
2. Deploy and open `https://quizmaster-liard-five.vercel.app/`.
3. In Tag Assistant, connect to the homepage. Confirm that a Google tag with ID `G-3FP8R0NDZN` is detected and that a page_view hit is sent.
4. In Google Analytics, open Reports > Realtime and visit the site in a separate tab. Allow a short delay for the visit to appear.
5. In AdSense, verify the site and review the ad unit. Ad serving can be limited or absent until Google approves the site and the ad unit is eligible.
6. Check `https://quizmaster-liard-five.vercel.app/ads.txt` returns the publisher record above.

## What this ZIP cannot guarantee

- Google AdSense approval, policy compliance approval, or that ads will fill on every visit.
- Google Analytics data appearing instantly; browser privacy settings, consent controls, blockers, network conditions and processing delays can affect collection.
- Correct configuration inside the private GTM account, AdSense account, GA4 property, or Vercel project settings.
- A successful Tag Assistant debug session in every browser.

Do not add a second copy of the GA4 tag to GTM unless the direct GA4 tag in the site is intentionally removed.
