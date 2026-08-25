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

## Current corrective implementation stage — LVC-5

LVC-0 remains the frozen production/evidence baseline. LVC-1 trust architecture, LVC-2 cornerstone upgrades, LVC-3 Wave A expansion, and LVC-4 Wave B/discovery are preserved. Phase LVC-5 is implemented on top of `fitmacros_adsense_lvc4_wave_b_discovery_full_repo.zip` (SHA-256 `40a73e6b86dd40e10aa1628e6ad8cb131329c821aa2dd43762d5b535b0115896`).

The public topology does not change in LVC-5: **29** indexable canonical routes and **16** substantial public guides remain the intended deployed state. This phase makes structural quality enforceable rather than publishing more content. A dedicated `content:validate` command now rejects malformed article metadata, invalid dates, duplicate slugs/titles/canonicals, empty sections, malformed or non-HTTPS source references, broken related links, article routes missing from the shared indexable/prerender route set, sitemap omissions/duplicates, and missing explicit Vercel static rewrites.

Crawler validation is also hardened. `seo:validate` now requires exactly one canonical link and one valid JSON-LD document on every prerendered public route, exactly one Article schema node on each article, aligned headline/url/dates, a valid heading outline, keyboard-focusable labeled internal links, and meaningful initial article HTML containing the title, excerpt, introduction, first substantive section, and body text. Article cards remain semantic anchors with visible keyboard focus treatment.

A separate `content:production:validate` command performs the crawler-facing post-deploy check against a real base URL. It verifies HTTP success, prerendered initial HTML, article-hub discoverability, exactly one canonical and Article schema, visible title/excerpt/introduction/body content, and heading integrity. This command is intentionally not run automatically before deployment because LVC-6 owns the live-production/indexing verification gate; it can also target a localhost static server for pre-deploy validation.

`npm run build` and `npm run release:validate` now enforce `content:validate` before a release can proceed. The validator explicitly leaves editorial usefulness to human review and does **not** impose a minimum word count or treat the 16-guide rollout target as a Google requirement.

This phase does **not** change the 16 article bodies, route inventory, AdSlot behavior, production AdSense environment values, Firebase, Brain v2, authenticated screens, or native projects. Frontend/Vercel deployment is required for the updated admin Wiki/repository release state; Firebase deployment is not required. Native Capacitor sync can remain deferred until later native testing. Search Console discovery/index evidence and the live production crawler check remain LVC-6 work, so the AdSense review gate stays closed.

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

The six original cornerstone articles remain independently crawlable through semantic links, route-manifest entries, static output, canonical metadata, and `sitemap.xml`. LVC-1 makes `/methodology` a first-class canonical trust route and adds visible publisher/date/source/related-reading metadata to every guide. LVC-2 materially deepens those same six canonical article URLs. LVC-3 adds six distinct Wave A decision guides through the same shared registry/SEO/prerender architecture. LVC-4 adds four distinct Wave B guides, bringing the intended post-deploy library to 16 articles and the indexable public manifest to 29 routes, while grouping the hub into four shared pillars plus Start here and Decision guides paths. Every article remains directly linked from `/articles`; no thin taxonomy route is introduced.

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

## Low-value-content corrective review gate

**Do not request another AdSense review until Phase LVC-6 acceptance criteria are satisfied.** Ownership verification or an available review button is not sufficient evidence that the content remediation has matured.

The corrective sequence is intentionally incremental:

1. **LVC-0 — Baseline freeze and evidence capture.** Record the exact repository, current AdSense reason, production ad configuration boundaries, route/article/sitemap counts, and Search Console evidence status.
2. **LVC-1 — Trust, authorship, methodology, and editorial foundation.** Add truthful shared metadata, sources/references support, Methodology content, and visible trust information.
3. **LVC-2 — Upgrade the six cornerstone guides.** Deepen the current pages with useful examples, decision frameworks, sourcing, and bounded fitmacros reasoning.
4. **LVC-3 — Publish the first reviewed expansion cohort.** Add the six approved Wave A decision guides with distinct reader purposes, real evidence boundaries, worked examples, and contextual internal links.
5. **LVC-4 — Publish the second cohort and strengthen discovery.** Add the four approved Wave B guides, then organize the hub into real content pillars and reading paths without thin taxonomy pages.
6. **LVC-5 — Technical content-quality guardrails.** Enforce structural integrity, canonical/link/reference validity, and crawler-visible content without arbitrary word-count rules.
7. **LVC-6 — Production deployment, indexing, and maturation gate.** Verify the completed knowledge layer on production and capture clear Search Console discovery/index evidence for priority pages.
8. **LVC-7 — Resubmission.** Only then confirm the issues are fixed and request another AdSense review.

Before LVC-7, verify all of the following:

1. Every intended canonical public route returns HTTP 200, including the article hub, all approved article-detail routes, and Methodology once introduced.
2. Initial HTML includes meaningful visible copy rather than only an empty React root.
3. Canonical URL, title, description, robots directive, structured data, and the AdSense ownership meta tag are correct per route.
4. `sitemap.xml` contains the intended indexable canonical URL set and is referenced by `robots.txt`.
5. `ads.txt` remains correct and publicly reachable.
6. Public navigation and article cards expose normal crawlable links with no orphaned knowledge pages.
7. Public pages do not contain ad units or load the live AdSense runtime script.
8. Protected routes remain authenticated and noindex.
9. Search Console live inspection succeeds for priority public routes and the new knowledge content has clear Google discovery/index evidence.
10. The AdSense Sites page still recognizes ownership, the current issue panel is understood, and Policy Center has been checked for any additional issue.
11. Production keeps `VITE_ADSENSE_LIVE_ENABLED=false` and no fake slot IDs exist throughout remediation and review.

The guide/article counts used by the corrective plan are internal fitmacros rollout targets, not Google rules. Do not pad pages or create keyword variants to satisfy a numerical target.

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

Current stage is **Low value content remediation**. `liveAdsEnabled` remains false. No live AdSense request should occur during LVC-0 through LVC-7. Post-approval activation starts only after AdSense marks `fitmacros.app` Ready, the approved production deploy sets `VITE_ADSENSE_LIVE_ENABLED=true`, and at least one real placement slot ID is configured.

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
# After Vercel deploy during LVC-6:
npm run content:production:validate
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run test
npm run baseline:validate
npm run mobile:validate
npm run release:plan -- <all changed files>
```

Production verification remains a separate manual gate after Vercel deploy. When a dependency install or full suite cannot run, report the exact limitation honestly and do not treat source-only checks as a substitute.
