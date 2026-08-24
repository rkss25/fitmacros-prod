# AdSense site review status

_Last updated: 2026-08-24_

This status note records the external Google AdSense review state and the repository-owned remediation baseline. Code remains the source of truth for runtime behavior; this file tracks review, production, indexing, and configuration evidence that also exists outside the repository.

## Phase LVC-0 baseline freeze — 2026-08-24

Source of truth for this baseline:

- Repository ZIP: `fitmacros_adsense_site_readiness_hardening_full_repo.zip`
- Repository SHA-256: `adeada9ce7ab2c8793523e2a11e8f27dc8e9a6c75472aed45c93107789e2c8b2`
- AdSense site: `fitmacros.app`
- AdSense site status: **Needs attention**
- Site ownership: **verified**
- Specific AdSense policy issue: **Low value content**
- AdSense publisher ID: `ca-pub-1133564146278621`
- Current long-form article count: **6**
- Current indexable public route count: **18**
- Current public noindex utility-route count: **5**
- Current protected/noindex route count: **11**
- Current sitemap URL count: **18**

The site was not approved in the current AdSense review state. The August 2026 diagnosis supersedes the earlier generic July rejection as the active review reason. The current remediation is therefore a content-value, trust, sourcing, discovery, and indexing effort. It is not an ad-slot, ownership, authentication-removal, or Auto Ads effort.

## Production state captured for LVC-0

The site-readiness hardening repository was published through the approved StackBlitz -> GitHub -> Vercel workflow before this baseline was frozen.

User-confirmed Vercel Production environment values on 2026-08-24:

- `VITE_ADSENSE_PUBLISHER_ID=ca-pub-1133564146278621`
- `VITE_ADSENSE_LIVE_ENABLED=false`
- `VITE_APP_ENV=production`

The following placement variables are intentionally **not configured** yet:

- `VITE_ADSENSE_SLOT_DASHBOARD_MAIN`
- `VITE_ADSENSE_SLOT_HISTORY_MAIN`
- `VITE_ADSENSE_SLOT_INSIGHTS_MAIN`
- `VITE_ADSENSE_SLOT_QUICK_LOG_AFTER_STICKY`
- `VITE_ADSENSE_SLOT_TEMPLATES_MAIN`

Do not invent slot IDs. Do not enable live AdSense before site approval and the later post-approval rollout gate.

## Repository crawlability baseline

The current repository preserves the site-readiness fixes that preceded the Low value content finding:

- The homepage and every indexable public route are prerendered with meaningful route-specific HTML.
- Vercel explicitly rewrites canonical public URLs to generated static HTML before the protected/app SPA fallback.
- All six original fitmacros articles are first-class canonical routes with individual titles, descriptions, Article structured data, semantic internal links, and sitemap entries.
- `public/sitemap.xml` contains 18 indexable canonical URLs.
- `public/robots.txt` allows the canonical public knowledge/product layer and disallows authenticated/private app areas including `/today`, `/history`, `/quick-log`, `/insights`, `/meals`, `/profile`, `/premium`, `/notifications`, `/projection-simulator`, `/admin`, and `/wiki`.
- `index.html` includes the ownership tag `google-adsense-account=ca-pub-1133564146278621` without globally injecting the live AdSense runtime script.
- `public/ads.txt` contains `google.com, pub-1133564146278621, DIRECT, f08c47fec0942fa0`.
- Public pages contain no AdSlot placements. Existing manual placements remain authenticated-only and subject to the existing consent, premium/ad-free, production-host, preview, staging, WebContainer, and native-shell guards.
- Protected application routes remain authenticated and `noindex`.

## Search Console baseline

Search Console index coverage is external account state and is not derivable from repository files. It has **not been fabricated or inferred** for this baseline.

Before Phase LVC-6 can be accepted, capture the Search Console state for the public knowledge layer, including at minimum:

1. `/`
2. `/articles`
3. all six current `/articles/<slug>` routes
4. the future `/methodology` route once LVC-1 is deployed
5. the submitted sitemap state and relevant discovered/indexed/excluded evidence

A normal browser fetch, crawler-visible HTML check, or public `site:` search is not a substitute for Search Console coverage evidence.

## Explicit AdSense review gate

**Do not request another AdSense review yet.**

A new review request is blocked until Phase LVC-6 acceptance criteria are satisfied. At minimum, the completed public trust/content work must be deployed, the intended canonical URLs must return meaningful initial HTML, sitemap/canonical/noindex behavior must be correct, and Search Console must show clear discovery/index evidence for the priority knowledge pages.

This gate remains in force even if ownership stays verified or the AdSense interface allows the review button to be clicked earlier.

## Current corrective sequence

- **LVC-0 — Baseline freeze and evidence capture:** repository baseline recorded here; no ad activation.
- **LVC-1 — Trust, authorship, methodology, and editorial foundation:** shared article metadata/trust architecture plus public Methodology content.
- **LVC-2 — Existing cornerstone upgrades:** materially deepen the six current guides.
- **LVC-3/LVC-4 — Carefully reviewed expansion:** add distinct high-value guides only after the cornerstone/trust foundation is sound.
- **LVC-5 — Structural quality guardrails:** validate metadata, linking, sitemap/prerender coverage, canonical uniqueness, and crawler-visible content without arbitrary word-count rules.
- **LVC-6 — Production/indexing maturation gate:** deploy and verify the completed knowledge layer and wait for Google discovery/index evidence.
- **LVC-7 — AdSense resubmission:** request review only after LVC-0 through LVC-6 pass.

The numerical guide targets in the corrective plan are internal fitmacros quality gates, not claimed Google requirements.

## Do not do during low-value-content remediation

- Do not set `VITE_ADSENSE_LIVE_ENABLED=true`.
- Do not enable Auto Ads.
- Do not add ads to public pages.
- Do not add placeholder or fake AdSense slot IDs.
- Do not temporarily remove authentication from protected app screens.
- Do not mass-publish thin pages or keyword variants merely to increase URL count.
- Do not treat article count or word count as an AdSense rule.
- Do not invent authors, credentials, certifications, medical reviewers, or expertise.
- Do not request another review before the LVC-6 gate is satisfied.

## Once AdSense says Ready

Post-approval activation is a separate phase and is not part of LVC-0 through LVC-7 remediation.

1. Create genuine manual Display ad units for approved placements.
2. Record only real numeric slot IDs in Vercel Production.
3. Correct/verify the live-release validator for the approved gradual-rollout behavior before activation if required by the post-approval plan.
4. Enable one low-risk authenticated placement first, preferably `insightsMain`.
5. Set `VITE_ADSENSE_LIVE_ENABLED=true` only when the chosen placement has a real slot ID and the release gates pass.
6. Redeploy Production because Vite environment variables are build-time values.
7. Test only as an eligible free web user with marketing consent accepted; never click live ads or force impressions.
8. Use a dedicated non-admin free crawler/demo account with fake data only if authenticated-page crawler access becomes necessary after activation.
9. Expand placements gradually and preserve the premium/ad-free promise.
10. Roll back immediately by setting `VITE_ADSENSE_LIVE_ENABLED=false` if policy, layout, or accidental-click risk appears.

## Runtime and SEO owners

- `src/app/seo/routeManifest.js` owns canonical/indexable public route metadata.
- `scripts/prerender-public-pages.mjs` owns crawler-readable static public HTML.
- `vercel.json` owns static public-route delivery before the SPA fallback.
- `src/lib/config/adsConfig.js` owns publisher/slot/env config and the live kill switch.
- `src/lib/ads/adRuntimeGuards.js` owns production host, preview, WebContainer, staging, localhost, and native-shell blocking.
- `src/components/ads/AdSlot.jsx` owns consent and premium/ad-free gates before script loading.
- `docs/ads/adsense-phased-implementation.md` owns the durable rollout, verification, review-gate, and rollback checklist.
