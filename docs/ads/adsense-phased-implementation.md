# AdSense phased implementation

_Last updated: 2026-08-25_

This document records the production-safe display AdSlot rollout and the public-site readiness work required for AdSense review. It intentionally covers normal web display ads only.

## Scope freeze

In scope: manual display `AdSlot` placements in authenticated content screens, centralized publisher/slot/runtime/consent/premium gates, `public/ads.txt`, crawler-readable public pages, AdSense site ownership verification, documentation, privacy/cookie copy, and validation coverage.

Out of scope: Rewarded or gamified ads, AdMob/native ad inventory, Auto Ads, public-page ads, and ads inside camera, scanner, composer, modal, onboarding, checkout, account deletion, or privacy-sensitive flows. Rewarded ads must be designed later as a separate fraud-protected credit system.

## Current external account status — 2026-08-24

Phase LVC-0 freezes the post-site-readiness baseline before the public knowledge layer is changed further.

- Source-of-truth repository: `fitmacros_adsense_site_readiness_hardening_full_repo.zip`.
- Source-of-truth SHA-256: `adeada9ce7ab2c8793523e2a11e8f27dc8e9a6c75472aed45c93107789e2c8b2`.
- `fitmacros.app` ownership is verified in AdSense.
- AdSense site status is **Needs attention** with the specific policy issue **Low value content**.
- `https://fitmacros.app/ads.txt` uses publisher `pub-1133564146278621`.
- The site-readiness hardening repository has already been published through StackBlitz -> GitHub -> Vercel.
- The repository baseline contains 18 indexable public routes, including six first-class long-form article routes, plus five public noindex utility routes and 11 protected/noindex application routes.
- Production Vercel is user-confirmed with `VITE_ADSENSE_PUBLISHER_ID=ca-pub-1133564146278621`, `VITE_ADSENSE_LIVE_ENABLED=false`, and `VITE_APP_ENV=production`.
- All five AdSense placement slot environment variables remain intentionally unset. Do not invent values.
- Google CMP remains the selected European regulations consent message.
- Auto Ads remains off.
- Search Console coverage is external evidence and must be captured separately; it must not be inferred from repository state or a public browser fetch.

## Current corrective implementation stage — LVC-7 review in progress

LVC-0 through LVC-6 are complete. The public knowledge layer is live with **16** substantial guides across **29** intended indexable canonical routes, the sitemap has been accepted by Search Console with 29 discovered pages, the homepage is indexed, and representative priority pages across the hub, Methodology, cornerstone content, Wave A, and Wave B passed Search Console live inspection and were submitted for priority indexing where appropriate.

The AdSense LVC-7 preflight was completed on 2026-08-25: ownership remained verified, `ads.txt` and the static `google-adsense-account` publisher identity matched `ca-pub-1133564146278621`, and Policy Center showed **No current issues**. The deployment owner then submitted a new review and confirmed that AdSense updated the request date to 2026-08-25 and shows **Review requested / Getting your site ready to show ads**.

No further low-value-content implementation should be added during the review merely to chase approval. Preserve the deployed content, routing, trust, and validation architecture unless a concrete production defect is found. `VITE_ADSENSE_LIVE_ENABLED` must remain `false`, all five slot IDs must remain unset, public pages must remain ad-free, and no duplicate review request should be made while the current review is pending.

If Google returns another rejection, the exact new AdSense reason becomes the next source of truth before any new corrective work begins. If Google marks `fitmacros.app` Ready, move to the separate post-approval gradual activation checklist; approval does not itself enable ads.

## Site-review connection versus live ad serving

The public HTML now includes:

```html
<meta name="google-adsense-account" content="ca-pub-1133564146278621" />
```

This is a static account/site verification signal. It does not render an ad, request inventory, bypass consent, or enable Auto Ads. The repository deliberately does not place the live AdSense runtime script in the global HTML shell.

Live requests remain controlled by the existing runtime decision order. Public pages do not contain `AdSlot` placements, and authenticated placements remain disabled until approval, real slot IDs, production configuration, consent, and entitlement gates all pass.

## Public site-readiness architecture

### Canonical route ownership

`src/legacy-app/seo/routeManifest.js` is the source of truth for indexable public routes, metadata, and sitemap eligibility. It includes the public product pages and every registered article detail route.

### Static HTML generation

`scripts/prerender-public-pages.mjs` creates meaningful HTML for the homepage and every indexable public route. Each page receives route-specific metadata, canonical URL, visible content, navigation, and one structured-data payload. Article pages receive Article and breadcrumb structured data.

### Production delivery

`vercel.json` explicitly rewrites every non-root indexable canonical path to its generated static `.html` artifact before the catch-all SPA rewrite. Protected and utility app routes continue to use the existing SPA/authentication behavior.

### Article discoverability

The six original cornerstone articles remain independently crawlable through semantic links, route-manifest entries, static output, canonical metadata, and `sitemap.xml`. LVC-1 makes `/methodology` a first-class canonical trust route and adds visible publisher/date/source/related-reading metadata to every guide. LVC-2 materially deepens those same six canonical article URLs. LVC-3 adds six distinct Wave A decision guides through the same shared registry/SEO/prerender architecture. LVC-4 adds four distinct Wave B guides, bringing the intended post-deploy library to 16 articles and the indexable public manifest to 29 routes, while grouping the hub into four shared pillars plus Start here and Decision guides paths. Every article remains directly linked from `/articles`; no thin taxonomy route is introduced.

## Runtime decision order

Live AdSense requests are blocked unless every gate passes: global ads enabled, `VITE_ADSENSE_LIVE_ENABLED=true`, script enabled, placement enabled, not native shell, not localhost/WebContainer/StackBlitz/staging/preview, host exactly `fitmacros.app` or `www.fitmacros.app`, marketing consent accepted, ad-free entitlement resolved, user not premium/ad-free, and publisher plus placement slot ID configured.

The safety rule is to prevent the live script/request from loading when a gate fails. Do not load live AdSense and then hide it with CSS.

## Config ownership

- `src/lib/config/adsConfig.js` owns publisher ID, live kill switch, runtime host rules, placements, and per-placement slot environment keys.
- `src/lib/ads/adRuntimeGuards.js` owns production host, preview, WebContainer, staging, localhost, native-shell, and configured-placement decisions.
- `src/components/ads/AdSlot.jsx` owns consent and premium gates before live rendering.
- `src/lib/ads/adsQaRuntime.js` owns dev/local/WebContainer placeholder helpers only.
- `src/legacy-app/seo/routeManifest.js`, `scripts/prerender-public-pages.mjs`, and `vercel.json` own public discovery and static delivery; they must not own ad eligibility.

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

## Low-value-content corrective review gate

The LVC-0 through LVC-6 gate has been satisfied and the LVC-7 review was submitted on **2026-08-25**.

The completed corrective sequence is:

1. **LVC-0 — Baseline freeze and evidence capture.** Recorded the exact repository, AdSense reason, production ad-configuration boundaries, route/article/sitemap counts, and external-evidence boundary.
2. **LVC-1 — Trust, authorship, methodology, and editorial foundation.** Added truthful shared metadata, references, Methodology content, and visible trust information.
3. **LVC-2 — Upgrade the six cornerstone guides.** Deepened the original guides with practical examples, decision frameworks, sourcing, uncertainty boundaries, and fitmacros-specific reasoning.
4. **LVC-3 — Publish the first reviewed expansion cohort.** Added the six distinct Wave A decision guides.
5. **LVC-4 — Publish the second cohort and strengthen discovery.** Added four Wave B guides and organized the hub into real content pillars and reading paths without thin taxonomy pages.
6. **LVC-5 — Technical content-quality guardrails.** Added release-enforced structural, canonical, link, reference, prerender, and crawler-visible-content validation without arbitrary word-count rules.
7. **LVC-6 — Production deployment, indexing, and maturation gate.** Deployed the completed knowledge layer, retained the repository's production crawler validator, submitted the 29-URL sitemap successfully, confirmed the homepage is indexed, and captured successful Search Console live-inspection evidence across the representative priority set.
8. **LVC-7 — Resubmission.** Confirmed ownership and publisher identity, confirmed Policy Center has no current issues, kept live ads disabled and slot IDs unset, then submitted the new AdSense review on 2026-08-25.

During the pending review:

1. Do not submit another review request.
2. Keep `VITE_ADSENSE_LIVE_ENABLED=false`.
3. Keep all five slot variables unset until real post-approval Display ad units exist.
4. Keep public pages ad-free and authentication intact on protected routes.
5. Do not mass-publish new pages, rewrite the library, or change SEO purely to influence the pending review.
6. Continue normal bug/security maintenance only when a concrete issue exists.
7. If Google rejects the site again, capture the exact new reason before changing code or content.
8. If Google marks the site Ready, follow the post-approval checklist rather than enabling all placements at once.

The guide/article counts used by the corrective plan are internal fitmacros rollout targets, not Google rules.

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

Current stage is **AdSense review pending after LVC-7 resubmission**. `liveAdsEnabled` remains false. No live AdSense request should occur while the review is pending. Post-approval activation starts only after AdSense marks `fitmacros.app` Ready, the approved production deploy sets `VITE_ADSENSE_LIVE_ENABLED=true`, and at least one real placement slot ID is configured.

The global rollback remains one environment change: set `VITE_ADSENSE_LIVE_ENABLED=false` and redeploy. Per-placement rollback is removing that placement slot ID or disabling the placement in `adsConfig.js`.

## Validation

Run:

```bash
npm run content:validate
npm run ads:validate
npm run ads:release:validate
npm run seo:generate
npm run build
npm run seo:validate
# Run against the production origin when production crawl verification is required:
npm run content:production:validate
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run test
npm run baseline:validate
npm run mobile:validate
npm run release:plan -- <all changed files>
```

Technical production verification is provided by the repository-owned `content:production:validate` command and supporting SEO/content validators. Search Console discovery/index state remains an external account gate because it cannot be inferred from repository or public-crawl state without authenticated Search Console access. When a dependency install or full suite cannot run, report the exact limitation honestly and do not treat source-only checks as a substitute.
