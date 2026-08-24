# AdSense site review status

_Last updated: 2026-08-05_

This status note records the external Google AdSense review state and the repository-owned site-readiness remediation. Code remains the source of truth for runtime behavior; this file tracks the review and deployment steps that happen outside the repo.

## Current status

- `fitmacros.app` is added in Google AdSense.
- `public/ads.txt` contains `google.com, pub-1133564146278621, DIRECT, f08c47fec0942fa0` and was previously verified as publicly reachable.
- Google reviewed the site, and the **site was not approved** on 2026-07-20. The rejection email did not identify a specific policy, page, or technical defect.
- The repository now contains an AdSense site-readiness hardening pass focused on crawler-readable public pages, canonical routing, first-class article pages, and an explicit AdSense ownership meta tag.
- The implementation must still be deployed to `fitmacros.app` and verified in production before requesting another review.
- Google CMP remains the selected European regulations consent path.
- Auto Ads remains off and must stay off for this rollout.
- Vercel Production must keep `VITE_ADSENSE_LIVE_ENABLED=false` until AdSense marks the site Ready and manual placement IDs are configured.

## Repository remediation completed

The following changes are now part of the source repository:

- The homepage and every indexable public route are prerendered with meaningful route-specific HTML rather than relying only on an empty SPA root.
- Vercel explicitly rewrites canonical public URLs to their generated static HTML files before the protected/app SPA fallback.
- All six original fitmacros articles are first-class canonical routes with individual titles, descriptions, Article structured data, internal links, and sitemap entries.
- The generated sitemap now contains 18 public URLs.
- `index.html` includes the ownership verification tag `google-adsense-account=ca-pub-1133564146278621` without loading the live AdSense runtime script.
- Public pages remain free of ad placements. Existing manual AdSlot placements remain authenticated-only.
- The existing consent, premium/ad-free, production-host, preview, staging, WebContainer, and native-shell guards remain unchanged.
- Public copy was adjusted so the production web product is presented as available now rather than appearing unfinished.

## Production verification required before resubmission

After the updated frontend is deployed, verify all of the following against `fitmacros.app`:

1. `/`, `/features`, `/pricing`, `/articles`, every `/articles/<slug>` route, `/about`, `/contact`, `/support`, `/roadmap`, `/careers`, `/terms`, `/privacy`, and `/cookies` return HTTP 200.
2. The initial HTML for each canonical route contains meaningful page content, its canonical URL, title, description, one JSON-LD payload, and the AdSense ownership meta tag.
3. `/sitemap.xml`, `/robots.txt`, and `/ads.txt` return HTTP 200 and contain the repository-generated content.
4. Article cards are crawlable links and all six article-detail URLs are present in the sitemap.
5. The public pages do not load `adsbygoogle.js`, do not render AdSlot components, and do not request live inventory.
6. Protected app routes remain authenticated/noindex and continue to use the SPA fallback.
7. Search Console can fetch the canonical public routes without redirect, rendering failure, or blocked resources.
8. The AdSense Sites page recognizes the site connection before another review is requested.

## Do not do before approval

- Do not turn on `VITE_ADSENSE_LIVE_ENABLED=true`.
- Do not enable Auto Ads.
- Do not add public-page ad placements merely to satisfy review.
- Do not add placeholder slot IDs.
- Do not globally load the AdSense runtime script before consent and entitlement gates.
- Do not click ads, ask testers to click ads, or force repeated production impressions.
- Do not configure crawler login until the account/site supports the protected-page crawler workflow after activation.

## Once AdSense says Ready

1. Create manual Display ad units:
   - `fm_web_today_dashboard_main`
   - `fm_web_history_main`
   - `fm_web_insights_main`
   - `fm_web_quick_log_after_sticky`
   - `fm_web_meals_templates_main`
2. Copy real numeric slot IDs into the matching Vercel Production variables.
3. Enable one low-risk placement first, preferably `insightsMain`.
4. Set `VITE_ADSENSE_LIVE_ENABLED=true` and redeploy production.
5. Test only as an eligible free web user with marketing consent accepted.
6. Verify premium/ad-free users and every blocked runtime still issue no live AdSense request.
7. Prepare a non-admin free crawler/demo account with fake data and configure protected-page crawler access only if required after activation.
8. Expand placement rollout gradually; keep Quick Log and Meals last because they are closest to tap-heavy workflows.
9. Roll back immediately by setting `VITE_ADSENSE_LIVE_ENABLED=false` if policy, layout, or accidental-click risk appears.

## Runtime and SEO owners

- `src/app/seo/routeManifest.js` owns canonical/indexable public route metadata.
- `scripts/prerender-public-pages.mjs` owns crawler-readable static public HTML.
- `vercel.json` owns static public-route delivery before the SPA fallback.
- `src/lib/config/adsConfig.js` owns publisher/slot/env config and the live kill switch.
- `src/lib/ads/adRuntimeGuards.js` owns production host, preview, WebContainer, staging, localhost, and native-shell blocking.
- `src/components/ads/AdSlot.jsx` owns consent and premium/ad-free gates before script loading.
- `docs/ads/adsense-phased-implementation.md` owns the durable rollout, verification, and rollback checklist.
