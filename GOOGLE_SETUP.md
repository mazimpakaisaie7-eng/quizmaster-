# Google setup — Quiz Master Rwanda v4.5.6

## Included in this ZIP

- GA4 Google tag: `G-3FP8R0NDZN`
- AdSense Auto ads publisher: `ca-pub-2666698676518429`
- `ads.txt`: `google.com, pub-2666698676518429, DIRECT, f08c47fec0942fa0`
- No manually positioned ad units; the old ad slot `9045712897` is not used.
- Google Tag Manager container snippet has been removed. The source project did not include a verified GTM container configuration, so this release uses one direct GA4 Google tag instead.

## What Auto ads means

The AdSense Auto ads script is installed in the `<head>` of the public content pages. There is no ad container, `data-ad-slot`, or hard-coded placement in the HTML. Google analyzes each page and chooses eligible placements automatically. Google may decide not to show an ad on a particular page or visit.

## Required account-side steps

1. In the AdSense account, confirm this site is listed and complete any ownership/site review steps.
2. Open **Ads → By site → Edit** for this domain.
3. Turn **Auto ads** on, review the formats and page exclusions, then choose **Apply now → Save**.
4. Wait for Google's review and processing. Ad serving is not guaranteed merely by deploying code.
5. In Google Analytics, open **Reports → Realtime** while visiting the live site in another tab.
6. In Tag Assistant, connect to `https://quizmaster-liard-five.vercel.app/` and check for the Google tag with ID `G-3FP8R0NDZN`.

## Important

The AdSense account holder must meet Google's age and account eligibility requirements. If the site owner is under 18, a parent or legal guardian must own and manage the AdSense account and payment arrangements; do not enter a false birth date or bypass Google's eligibility checks.

## Pages carrying tags

- `index.html`
- `articles.html`
- `about.html`
- `contact.html`
- `privacy-policy.html`
- `terms.html`

`offline.html` intentionally carries no ads or analytics.
