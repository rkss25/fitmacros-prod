# AdSense site review status

_Last updated: 2026-09-02_

This status note records the external Google AdSense review state and the repository-owned remediation baseline. Code remains the source of truth for runtime behavior; this file tracks review, production, indexing, and configuration evidence that also exists outside the repository.

The unified advertising ADS-0 audit for the newest 2026-09-02 repository is recorded in `docs/updates/adsense-admob-ads0-baseline.md`. That newer audit supersedes older repository-version assumptions while preserving this LVC review history.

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
- **LVC-3 — First reviewed expansion cohort:** add six distinct Wave A decision guides on execution quality, logging confidence, weight trends, target ownership, observed TDEE, and historical targets.
- **LVC-4 — Second reviewed expansion cohort and discovery:** add four distinct Wave B guides and organize the hub into useful reading paths without thin taxonomy pages.
- **LVC-5 — Structural quality guardrails:** validate metadata, linking, sitemap/prerender coverage, canonical uniqueness, and crawler-visible content without arbitrary word-count rules.
- **LVC-6 — Production/indexing maturation gate:** deploy and verify the completed knowledge layer and wait for Google discovery/index evidence.
- **LVC-7 — AdSense resubmission:** request review only after LVC-0 through LVC-6 pass.

The numerical guide targets in the corrective plan are internal fitmacros quality gates, not claimed Google requirements.

## Phase LVC-1 repository implementation — 2026-08-24

Phase LVC-1 is implemented in the repository on top of the approved LVC-0 baseline. Its implementation source of truth is `fitmacros_adsense_lvc0_baseline_freeze_full_repo.zip` with SHA-256 `26e5561595eb42bcc321aaac5aae616a838941331df491874c608e88138e06a7`.

The LVC-0 evidence above remains a frozen pre-LVC-1 production baseline. After the LVC-1 frontend is deployed, the intended public manifest expands from 18 to **19** indexable canonical routes because `/methodology` becomes a first-class public page. The six-article count does not change in this phase.

LVC-1 adds the following trust foundation without rewriting the six cornerstone article bodies:

- A shared article trust contract with truthful `publishedAt`, `updatedAt`, `methodologyKey`, `sourceReferences`, and curated `relatedSlugs` metadata.
- Visible organization attribution (`Published by fitmacros`), publication/update dates, an educational-content boundary, shared source/reference rendering, and curated related reading on all six article pages.
- A substantial public `/methodology` page explaining the current fitmacros approach to Mifflin-St Jeor starting estimates, recommended-versus-active targets, historical target context, logging reliability, trend maturity, guarded observed TDEE, plan-versus-execution diagnosis, and advisory/manual-target ownership.
- Public content standards on About covering publisher identity, evidence versus product methodology, material update/correction dates, and educational boundaries without inventing authors, credentials, medical reviewers, or endorsements.
- `datePublished` and `dateModified` in Article structured data, using the same shared structured-data builder for the interactive runtime and prerender pipeline.
- `/methodology` canonical metadata, breadcrumb structured data, prerender output, sitemap entry, semantic internal links, and explicit Vercel static delivery before the SPA fallback.
- SEO validation for article trust metadata/reference shape/related links, visible prerender trust content, structured-data dates, Methodology crawlability, and truthful sitemap `lastmod` values.

Deployment status at this repository handoff: **Vercel/frontend deployment is still required** for the new public content to become the production state. Firebase deployment is not required. Native Capacitor sync is required before later native testing because shared frontend assets changed, but it remains intentionally deferred while native work is out of scope.

Search Console discovery/index evidence remains external and pending. Do not count the new `/methodology` route as discovered or indexed until Search Console confirms it after production deployment.

At the LVC-1 handoff, the AdSense boundary remained unchanged: keep `VITE_ADSENSE_LIVE_ENABLED=false`, keep all five slot IDs unset, do not add ads to public pages, and **do not request another AdSense review**. LVC-2 through LVC-6 were still pending at that checkpoint.


## Phase LVC-2 repository implementation — 2026-08-24

Phase LVC-2 is implemented on top of the approved LVC-1 repository `fitmacros_adsense_lvc1_trust_methodology_full_repo.zip` with SHA-256 `14f989c0a8246029ce03d2f4f0476f57732f2fd0c501363850d336d7a0682e8b`.

The route inventory does not expand in this phase: the intended post-deploy state remains **19** indexable public routes with the same **six** cornerstone article URLs plus `/methodology`. The change is depth and usefulness, not URL count.

All six cornerstone guides are materially rewritten around the Phase LVC-2 quality template:

- direct-answer introductions that distinguish estimates, evidence, and product guidance;
- concrete worked examples using clearly labeled hypothetical numbers;
- explicit decision frameworks rather than generic advice;
- common mistakes/failure modes;
- “when not to act” or equivalent uncertainty boundaries;
- fitmacros-specific reasoning around plan versus execution, logging reliability, historical target context, guarded observed TDEE, manual-target ownership, macro tradeoffs, and conservative target-adjustment timing;
- practical conclusions, real source references, and curated related reading.

Current approximate article body sizes from the repository are:

- TDEE guide: ~1,200 words;
- protein guide: ~1,070 words;
- cutting/bulking/maintenance guide: ~1,270 words;
- week-three/adherence guide: ~1,130 words;
- meal-prep guide: ~1,150 words;
- target-adjustment guide: ~1,270 words.

These are internal content-depth observations only. They are **not** Google requirements and no validator enforces a minimum word count.

The rewrite also corrects important trust problems in the earlier copy. The adherence guide now states that “week three” is a useful shorthand rather than a scientific universal threshold. Protein ranges distinguish total-body-weight guidance from the higher fat-free-mass ranges reviewed in lean resistance-trained athletes under energy restriction. Phase-duration and target-adjustment sections avoid presenting fixed calendars or adherence percentages as universal rules. Nutrition/physiology statements are bounded by the existing LVC-1 sources and educational disclaimer.

The prerender pipeline now renders each article conclusion in initial HTML, and focused tests/SEO validation require the practical article structure and crawler-visible conclusion without turning editorial quality into a word-count score.

Deployment status at this repository handoff: **Vercel/frontend deployment is required** for the upgraded article content to become production. Firebase deployment is not required. Native Capacitor sync is required before later native testing because shared frontend assets changed, but it remains intentionally deferred.

Search Console discovery/index evidence remains external and pending. Do not request another AdSense review. At the LVC-2 checkpoint, LVC-3 through LVC-6 remained pending, `VITE_ADSENSE_LIVE_ENABLED` stayed `false`, and all five slot IDs stayed unset.

## Phase LVC-3 repository implementation — 2026-08-24

Phase LVC-3 is implemented on top of the approved LVC-2 repository `fitmacros_adsense_lvc2_cornerstone_guides_full_repo.zip` with SHA-256 `f742c07e57ef19f3ce6a75306005d498b5066f20334a13b76e0d13cd5707c72f`.

The intended post-deploy public manifest expands from 19 to **25** indexable canonical routes, and the public article library expands from six to **12** substantial guides. The six LVC-2 cornerstone URLs are preserved; LVC-3 adds exactly the six approved Wave A guides from the corrective plan:

1. **How to tell whether your calorie target is wrong or your execution is inconsistent** — a plan-versus-execution diagnostic matrix that separates target quality, execution quality, and insufficient evidence.
2. **Why incomplete food logging should lower confidence, not count as failed adherence** — separates logging completeness from known nutrition execution and explains why missing intake must increase uncertainty rather than be silently treated as overeating or undereating.
3. **How to read a weight trend without overreacting to daily scale changes** — explains distributed weigh-ins, hydration/glycogen noise, trend evidence, and why short-term scale movement should not be converted into precise fat-change claims.
4. **Manual macro targets vs calculator recommendations: when each makes sense** — explains target ownership, calculator estimates, reasons to override recommendations, historical context, and why fitmacros does not silently replace a user-owned plan.
5. **What observed TDEE means — and when you should not trust it yet** — explains observed-TDEE evidence, logging/weight-data guardrails, plausibility boundaries, and the current engine rule that observed TDEE cannot independently override formula TDEE or trigger a target change.
6. **Why historical targets matter when reviewing old food logs** — explains day-level target snapshots, fallback context, a mid-month target-change example, and why an old day should be interpreted against the plan active on that day rather than today's target.

The six new guides reuse the existing LVC-1 article contract, source-reference registry, trust metadata, Article structured data, Methodology relationship, and curated related-reading model. Existing cornerstone guides now link contextually into the new decision guides, and the public Features page links to three Wave A guides through normal semantic article anchors. The Articles hub continues to render the shared article registry; pillar grouping and reading-path redesign remain LVC-4 work.

Two additional real source references were added where the new topics require evidence boundaries: a 2019 systematic review comparing dietary assessment methods with doubly labeled water for self-reported energy-intake limitations, and a 2022 narrative review on muscle glycogen and body hydration for short-term body-weight variability. Product-specific claims continue to come from verified fitmacros engine behavior rather than invented external authority.

The SEO/prerender validation layer now verifies the 12-article/25-route Wave A state, canonical/static rewrite coverage, required content structure, source/related-link integrity, crawler-visible article output, and the Features-to-article discovery links. No arbitrary word-count requirement was added.

Deployment status at this repository handoff: **Vercel/frontend deployment is required** for the six new public article routes, generated sitemap, static rewrites, and public discovery links to become production. Firebase deployment is not required. Native Capacitor sync is required before later native testing because shared frontend assets changed, but remains intentionally deferred.

Search Console discovery/index evidence remains external and pending. Do not request another AdSense review. LVC-4 through LVC-6 remain pending, `VITE_ADSENSE_LIVE_ENABLED` must remain `false`, and all five slot IDs must remain unset.

## Phase LVC-4 repository implementation — 2026-08-24

Phase LVC-4 is implemented on top of the approved LVC-3 repository `fitmacros_adsense_lvc3_wave_a_guides_full_repo.zip` with SHA-256 `78105fba40c84ebe66ce6a75306005d498b5066f20334a13b76e0d13cd5707c72f`.

The intended post-deploy public manifest expands from 25 to **29** indexable canonical routes, and the public article library expands from 12 to the corrective plan's initial internal target of **16 substantial guides**. LVC-4 adds exactly the four approved Wave B guides:

1. **Plateau, water weight, or logging noise: what to check before changing calories** — a staged diagnostic that checks target context, logging coverage, weight-trend maturity, and temporary noise before a calorie change is considered.
2. **Protein is on target but calories are not: how macro crowding happens** — explains how protein can be aligned while fat/carbohydrate choices and portions consume the remaining calorie budget, with practical meal-level tradeoffs rather than demonizing a macro.
3. **How to build repeat meals without eating the exact same thing every day** — a flexible template model using a protein anchor plus swappable carbohydrate, fat, produce, and flavor modules so repeatability does not become rigidity.
4. **A 30-day macro review: what to look at before changing your plan** — a public version of the fitmacros review-window approach covering data coverage, historical targets, execution, recurring patterns, weight-trend evidence, and what should remain uncertain.

The Articles hub is also upgraded from one undifferentiated grid into four shared content pillars — **Targets & metabolism**, **Execution & adherence**, **Meals & macros**, and **Planning & trends** — plus two curated semantic reading paths: **Start here** for new macro trackers and **Decision guides** for users deciding whether evidence supports a plan change. These are presentation/grouping contracts only; no thin pillar/category landing URLs are created.

All 16 guides now carry a valid shared pillar assignment and remain reachable from the main `/articles` HTML through ordinary links. Wave B guides reuse the existing LVC-1 trust/source/structured-data contract and the LVC-2/LVC-3 practical article structure. Every guide retains curated related reading, and the public Methodology page now links directly to a small set of guides where the product methodology is applied in practice. Existing Features learning links remain in place; Pricing and About were not given article links where they would not materially help the reader.

The SEO/prerender validation layer now verifies the 16-article/29-route state, the four approved pillars, both curated reading paths, Wave B content structure, all article-to-pillar assignments, hub reachability for every article URL, Methodology-to-guide links, sitemap coverage, and explicit Vercel static delivery. No article-count or word-count myth is enforced as a Google rule.

Deployment status at this repository handoff: **Vercel/frontend deployment is required** for the four new article routes, grouped hub, generated sitemap, static rewrites, and Methodology discovery links to become production. Firebase deployment is not required. Native Capacitor sync is required before later native testing because shared frontend assets changed, but remains intentionally deferred.

Search Console discovery/index evidence remains external and pending. Do not request another AdSense review. LVC-5 and LVC-6 remain pending, `VITE_ADSENSE_LIVE_ENABLED` must remain `false`, and all five slot IDs must remain unset.

## Phase LVC-5 repository implementation — 2026-08-25

Phase LVC-5 is implemented on top of the approved LVC-4 repository `fitmacros_adsense_lvc4_wave_b_discovery_full_repo.zip` with SHA-256 `40a73e6b86dd40e10aa1628e6ad8cb131329c821aa2dd43762d5b535b0115896`.

The public content topology is intentionally unchanged: **16** substantial guides remain distributed across **29** intended indexable canonical routes. LVC-5 adds technical quality guardrails rather than more URLs or article copy.

Repository enforcement now includes:

- `npm run content:validate` for required article metadata, valid publication/update dates, non-empty sections, source-reference shape and HTTPS URLs, related-link integrity, duplicate slug/title/canonical detection, shared indexable/prerender route membership, sitemap uniqueness/`lastmod`, and explicit Vercel static rewrite coverage.
- `npm run build` and `npm run release:validate` invoke the content validator so malformed public content fails before release.
- `npm run seo:validate` now parses prerendered HTML and requires one canonical link, one valid JSON-LD document, one matching Article schema per article, valid semantic heading order, labeled keyboard-focusable internal links, and meaningful initial article body content rather than an empty shell.
- Article UI tests explicitly protect semantic anchor cards and keyboard focusability; content-validator tests include negative probes for missing metadata, invalid dates, empty sections, insecure source URLs, and broken related links.
- `npm run content:production:validate` provides the crawler-oriented post-deploy check for LVC-6. Against a production or localhost base URL it verifies HTTP success, prerendered initial HTML, hub discoverability, canonical/Article schema uniqueness, visible title/excerpt/introduction/body text, and heading integrity.

The quality validator deliberately does **not** score editorial usefulness or enforce a minimum word count. Editorial value remains a human acceptance gate, consistent with the corrective plan and Google's people-first guidance.

Deployment status at this repository handoff: **Vercel/frontend deployment is required** for the updated admin Wiki/release state. No public route or article body changes require Firebase work; Firebase deployment is not required. Native Capacitor sync remains deferred until later native testing. LVC-6 production verification, Search Console evidence capture, and maturation remain pending.

**At the LVC-5 checkpoint, another AdSense review remained blocked until LVC-6 passed.** `VITE_ADSENSE_LIVE_ENABLED` remained `false`, all five slot IDs remained unset, and public pages remained ad-free.

## Phase LVC-6 completed — production, Search Console, and maturation evidence — 2026-08-25

Phase LVC-6 started from the approved LVC-5 repository `fitmacros_adsense_lvc5_content_quality_guardrails_full_repo.zip` with SHA-256 `618b7fb7f26eff5a4984f22ce973265d4f9398e48230dc64b725518f7773a132`. The repository-side content remediation remains complete through LVC-5: **16** substantial guides, **29** intended indexable canonical routes, shared trust/methodology/discovery architecture, and release-enforced content/crawler guardrails.

The deployment owner confirmed on 2026-08-25 that `fitmacros_adsense_lvc6_production_indexing_gate_full_repo.zip` is the LVC-6 state live in Vercel Production. The repository preserves `scripts/validate-public-content-production.mjs` plus the LVC-5 content/SEO validators for deterministic crawl-contract checks; no separate GitHub Actions LVC-6 workflow was deployed. Search Console supplied the authenticated discovery/index evidence used to close the phase.

Authenticated Google Search Console evidence captured on 2026-08-25 closes the external maturation boundary:

- The `fitmacros.app` Domain property is verified.
- `https://fitmacros.app/sitemap.xml` was submitted successfully and Search Console reported **29 discovered pages**.
- The homepage is already **on Google / indexed**; its live test passed with crawl allowed, successful fetch, indexing allowed, and the expected `https://fitmacros.app/` canonical.
- `/articles` passed the live test and was submitted for priority indexing.
- `/methodology` was discovered through the sitemap, later passed the live test, and was submitted for priority indexing.
- The TDEE cornerstone guide was discovered through the sitemap, passed the live test, and was submitted for priority indexing.
- The target-adjustment cornerstone guide, representative observed-TDEE Wave A guide, and representative 30-day-review Wave B guide were live-tested successfully and submitted for priority indexing.
- The focused inspection set therefore provides direct crawlability/indexing-allowed evidence across the homepage, hub, trust page, upgraded cornerstone content, and both expansion cohorts. LVC-6 does not require every one of the 29 URLs to be individually requested or already indexed.

With Production live, the sitemap processed, the homepage indexed, and representative priority content showing successful live crawl/index eligibility, **Phase LVC-6 is accepted as complete**. Search Console may continue to mature the remaining URLs naturally through the sitemap and internal links.

## Phase LVC-7 AdSense resubmission — 2026-08-25

The LVC-7 preflight and resubmission are complete.

Evidence captured before resubmission:

- AdSense continued to show the existing **Needs attention / Low value content** state before the new review, as expected; no new site-level issue was introduced.
- Site ownership remains verified.
- The publisher identity remains `ca-pub-1133564146278621`.
- The repository/public ownership meta remains `<meta name="google-adsense-account" content="ca-pub-1133564146278621">`.
- `ads.txt` remains `google.com, pub-1133564146278621, DIRECT, f08c47fec0942fa0`.
- AdSense Policy Center showed **No current issues**.
- `VITE_ADSENSE_LIVE_ENABLED=false` remains the required Production boundary during review.
- All five placement slot variables remain intentionally unset; no fake slot IDs were created and public pages remain ad-free.

The deployment owner submitted the new AdSense review on **2026-08-25** and confirmed after refresh that AdSense updated the request date to the current date. AdSense now shows **Review requested / Getting your site ready to show ads** for the new review cycle.

**LVC-7 is complete.** While Google reviews the site, do not submit another review, do not enable live ads, do not add public ad inventory, and do not make approval-chasing content/SEO changes unless a concrete production defect is discovered. If Google rejects the site again, capture the exact new reason before beginning another corrective implementation. If Google marks the site Ready, move to the separate post-approval gradual ad-activation plan below.

## Do not do during low-value-content remediation

- Do not set `VITE_ADSENSE_LIVE_ENABLED=true`.
- Do not enable Auto Ads.
- Do not add ads to public pages.
- Do not add placeholder or fake AdSense slot IDs.
- Do not temporarily remove authentication from protected app screens.
- Do not mass-publish thin pages or keyword variants merely to increase URL count.
- Do not treat article count or word count as an AdSense rule.
- Do not invent authors, credentials, certifications, medical reviewers, or expertise.
- Do not submit duplicate review requests while the current LVC-7 review is pending; if the review returns another rejection, capture the exact new reason before changing code or content.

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

- `src/legacy-app/seo/routeManifest.js` owns canonical/indexable public route metadata.
- `scripts/prerender-public-pages.mjs` owns crawler-readable static public HTML.
- `vercel.json` owns static public-route delivery before the SPA fallback.
- `src/lib/config/adsConfig.js` owns publisher/slot/env config and the live kill switch.
- `src/lib/ads/adRuntimeGuards.js` owns production host, preview, WebContainer, staging, localhost, and native-shell blocking.
- `src/components/ads/AdSlot.jsx` owns consent and premium/ad-free gates before script loading.
- `docs/ads/adsense-phased-implementation.md` owns the durable rollout, verification, review-gate, and rollback checklist.

## Ads.txt crawler hardening — 2026-09-02

AdSense Sites was user-confirmed to still show `Ads.txt status: Not found` while `https://fitmacros.app/ads.txt` visibly returned the correct authorized-seller line in a normal browser. The repository already contained the correct `public/ads.txt` contents, so this was treated as a delivery/crawler-hardening issue rather than an authorization-line change.

Repository hardening for the next Vercel deployment now:

- serves `/ads.txt` with an explicit `Content-Type: text/plain; charset=utf-8`;
- uses `Cache-Control: public, max-age=0, must-revalidate` so crawler refreshes are not held behind a stale long-lived asset response;
- explicitly exposes `X-Robots-Tag: all` for `/ads.txt`;
- validates that `robots.txt` allows general crawling and never disallows `/ads.txt`;
- preserves the exact seller line `google.com, pub-1133564146278621, DIRECT, f08c47fec0942fa0`.

This change does **not** enable live AdSense, create ad units, or alter the current review gate. After the hardened frontend is deployed, AdSense must be asked to **Check for updates** for `fitmacros.app`; the AdSense crawler/status refresh remains external Google state.

