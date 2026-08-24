# AdSense phased implementation

_Last updated: 2026-08-05_

This document records the production-safe display AdSlot rollout and the public-site readiness work required for AdSense review. It intentionally covers normal web display ads only.

## Scope freeze

In scope: manual display `AdSlot` placements in authenticated content screens, centralized publisher/slot/runtime/consent/premium gates, `public/ads.txt`, crawler-readable public pages, AdSense site ownership verification, documentation, privacy/cookie copy, and validation coverage.

Out of scope: Rewarded or gamified ads, AdMob/native ad inventory, Auto Ads, public-page ads, and ads inside camera, scanner, composer, modal, onboarding, checkout, account deletion, or privacy-sensitive flows. Rewarded ads must be designed later as a separate fraud-protected credit system.

## Current external account status — 2026-08-05

- `fitmacros.app` ownership was previously verified in AdSense.
- `https://fitmacros.app/ads.txt` was previously confirmed publicly reachable with the expected publisher line.
- Google reviewed `fitmacros.app` and did not approve the site on 2026-07-20. The email was generic and did not identify a specific page or policy defect.
- A focused repository hardening pass now makes the public product and article content available as route-specific prerendered HTML, adds explicit static Vercel routing, and adds the AdSense ownership meta tag.
- The updated frontend must be deployed and verified before requesting another AdSense review.
- Google CMP remains the selected European regulations consent message.
- Auto Ads remains off.
- Production Vercel must keep `VITE_ADSENSE_LIVE_ENABLED=false` during remediation and re-review.
- Placement slot variables must remain unset until real manual Display ad units exist and AdSense marks the site Ready.

## Site-review connection versus live ad serving

The public HTML now includes:

```html
<meta name="google-adsense-account" content="ca-pub-1133564146278621" />
```

This is a static account/site verification signal. It does not render an ad, request inventory, bypass consent, or enable Auto Ads. The repository deliberately does not place the live AdSense runtime script in the global HTML shell.

Live requests remain controlled by the existing runtime decision order. Public pages do not contain `AdSlot` placements, and authenticated placements remain disabled until approval, real slot IDs, production configuration, consent, and entitlement gates all pass.

## Public site-readiness architecture

### Canonical route ownership

`src/app/seo/routeManifest.js` is the source of truth for indexable public routes, metadata, and sitemap eligibility. It includes the public product pages and every registered article detail route.

### Static HTML generation

`scripts/prerender-public-pages.mjs` creates meaningful HTML for the homepage and every indexable public route. Each page receives route-specific metadata, canonical URL, visible content, navigation, and one structured-data payload. Article pages receive Article and breadcrumb structured data.

### Production delivery

`vercel.json` explicitly rewrites every non-root indexable canonical path to its generated static `.html` artifact before the catch-all SPA rewrite. Protected and utility app routes continue to use the existing SPA/authentication behavior.

### Article discoverability

The six original articles are independently crawlable through semantic links, route-manifest entries, static output, canonical metadata, and `sitemap.xml`. The article hub is not the only indexable article URL.

## Runtime decision order

Live AdSense requests are blocked unless every gate passes: global ads enabled, `VITE_ADSENSE_LIVE_ENABLED=true`, script enabled, placement enabled, not native shell, not localhost/WebContainer/StackBlitz/staging/preview, host exactly `fitmacros.app` or `www.fitmacros.app`, marketing consent accepted, ad-free entitlement resolved, user not premium/ad-free, and publisher plus placement slot ID configured.

The safety rule is to prevent the live script/request from loading when a gate fails. Do not load live AdSense and then hide it with CSS.

## Config ownership

- `src/lib/config/adsConfig.js` owns publisher ID, live kill switch, runtime host rules, placements, and per-placement slot environment keys.
- `src/lib/ads/adRuntimeGuards.js` owns production host, preview, WebContainer, staging, localhost, native-shell, and configured-placement decisions.
- `src/components/ads/AdSlot.jsx` owns consent and premium gates before live rendering.
- `src/lib/ads/adsQaRuntime.js` owns dev/local/WebContainer placeholder helpers only.
- `src/app/seo/routeManifest.js`, `scripts/prerender-public-pages.mjs`, and `vercel.json` own public discovery and static delivery; they must not own ad eligibility.

Feature screens should only pass a placement key. They must not hard-code publisher IDs, slot IDs, runtime host rules, consent exceptions, premium exceptions, or crawler-review logic.

## Publisher and slot IDs

Publisher ID: `ca-pub-1133564146278621`.

`public/ads.txt` contains:

```text
google.com, pub-1133564146278621, DIRECT, f08c47fec0942fa0
```

Per-placement slot variables:

- `VITE_ADSENSE_SLOT_DASHBOARD_MAIN`
- `VITE_ADSENSE_SLOT_HISTORY_MAIN`
- `VITE_ADSENSE_SLOT_INSIGHTS_MAIN`
- `VITE_ADSENSE_SLOT_QUICK_LOG_AFTER_STICKY`
- `VITE_ADSENSE_SLOT_TEMPLATES_MAIN`

Keep defaults blank until matching manual Display ad units exist. Do not restore one shared slot ID across all placements.

## Pre-resubmission gate

Do not request another review until the deployed production site passes all of these checks:

1. Every canonical route and all six article-detail routes return HTTP 200.
2. Initial HTML includes meaningful visible copy rather than only an empty React root.
3. Canonical URL, title, description, robots directive, structured data, and the AdSense ownership meta tag are correct per route.
4. `sitemap.xml` contains all 18 indexable URLs and is referenced by `robots.txt`.
5. `ads.txt` remains correct and publicly reachable.
6. Public navigation and article cards expose normal crawlable links.
7. Public pages do not contain ad units or load the live AdSense runtime script.
8. Protected routes remain authenticated and noindex.
9. Search Console can inspect the public URLs without blocked or redirected content.
10. The AdSense Sites page recognizes the site connection and shows no unresolved account-specific instruction.

## Post-approval checklist

When AdSense marks `fitmacros.app` Ready:

1. Confirm Auto Ads remains off.
2. Create one manual Display ad unit for each approved placement.
3. Record the actual numeric slot IDs in Vercel Production.
4. Start with one low-risk placement, preferably `insightsMain`; leave other slot variables blank.
5. Set `VITE_ADSENSE_LIVE_ENABLED=true` only after the first real slot ID exists.
6. Redeploy production because Vite environment variables are build-time values.
7. Test as an eligible free user on `fitmacros.app` with marketing consent accepted. Do not click live ads or force impressions.
8. Create a dedicated non-admin free crawler/demo account with fake profile/log/template data and configure crawler access only if the activated account reports protected-page crawler limitations.
9. Expand Today, History, Quick Log, and Meals gradually after the first placement is stable.
10. Roll back by setting `VITE_ADSENSE_LIVE_ENABLED=false` if policy, layout, or accidental-click risks appear.

## Crawler/demo account boundary

Protected-page crawler access is a post-activation operational step. The demo account must be free, non-admin, non-premium, and populated only with fake content. Do not expose a real customer account, an admin account, or sensitive production data. Public-site approval must not depend on weakening authentication or making protected tracking screens indexable.

## QA and invalid traffic rules

Allowed: placeholder previews in local/dev/WebContainer environments and automated tests proving guards, routing, metadata, prerendering, and static connection behavior.

Not allowed: clicking live ads, asking anyone to click live ads, repeatedly refreshing production to force impressions, loading live AdSense on local/preview/staging/native shells, allowing QA bypass on production, or adding public-page ad inventory solely for review.

## Rollout and rollback

Current stage is site-readiness remediation and re-review preparation. `liveAdsEnabled` remains false. No live AdSense request should occur until production approval is confirmed, the production deploy sets `VITE_ADSENSE_LIVE_ENABLED=true`, and at least one real placement slot ID is configured.

The global rollback remains one environment change: set `VITE_ADSENSE_LIVE_ENABLED=false` and redeploy. Per-placement rollback is removing that placement slot ID or disabling the placement in `adsConfig.js`.

## Validation

Run:

```bash
npm run ads:validate
npm run ads:release:validate
npm run seo:generate
npm run build
npm run seo:validate
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run test
npm run baseline:validate
npm run mobile:validate
npm run release:plan -- <all changed files>
```

Production verification remains a separate manual gate after Vercel deploy. When a dependency install or full suite cannot run, report the exact limitation honestly and do not treat source-only checks as a substitute.
