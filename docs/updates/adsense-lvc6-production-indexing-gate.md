# AdSense LVC-6 production, indexing, and maturation gate

_Last updated: 2026-08-25_

This document is the operational checklist and evidence record for Phase LVC-6 of the fitmacros AdSense low-value-content corrective plan. LVC-6 is not another content-development phase. It deploys the completed LVC-1 through LVC-5 public knowledge layer, verifies the production crawl contract, and waits for Search Console evidence that Google has discovered the new state before any AdSense resubmission.

## LVC-6 source of truth

- Repository ZIP entering the phase: `fitmacros_adsense_lvc5_content_quality_guardrails_full_repo.zip`
- Repository SHA-256: `618b7fb7f26eff5a4984f22ce973265d4f9398e48230dc64b725518f7773a132`
- Intended indexable public routes after deployment: **29**
- Intended long-form public guides: **16**
- Public noindex utility routes: **5**
- Protected/noindex application routes: **11**
- Live AdSense switch: **must remain false**
- AdSense placement slot IDs: **must remain unset**
- Firebase deployment: **not required**
- Native Capacitor sync: **may remain deferred until later native testing**

The repository already contains the LVC-5 structural and crawler validators. No production code change is expected in LVC-6 unless live verification exposes a real defect.

## Gate status

Current state: **IN PROGRESS — production deployment and Search Console evidence are still external/pending.**

LVC-6 must not be marked complete from repository validation alone. A successful local build or prerender does not prove that Vercel serves the same state, and public search-engine queries are not a substitute for Search Console URL Inspection evidence.

## Step 1 — deploy the completed knowledge layer

Use the approved office workflow only:

```text
full repo ZIP
→ StackBlitz GitHub-backed project
→ GitHub
→ Vercel Production
```

Deploy the latest approved repository for this phase. Do not deploy Firebase. Do not alter the five AdSense slot environment variables. Confirm Vercel Production still has:

```text
VITE_ADSENSE_PUBLISHER_ID=ca-pub-1133564146278621
VITE_ADSENSE_LIVE_ENABLED=false
VITE_APP_ENV=production
```

## Step 2 — run the live crawler validator

After Vercel reports the production deployment as ready, run from a dependency-installed copy of the deployed repository:

```bash
npm run content:production:validate
```

The command defaults to `https://fitmacros.app`. It must pass against the real production origin, not only localhost.

This check covers the Articles hub and all 16 article URLs for HTTP success, meaningful prerendered initial HTML, semantic hub discovery, canonical uniqueness, Article schema alignment, substantive visible content, and heading integrity.

## Step 3 — manual production URL verification

Verify HTTP 200, meaningful initial HTML, canonical/indexing behavior, and expected content for the following surfaces:

### Core public surfaces

- `https://fitmacros.app/`
- `https://fitmacros.app/articles`
- `https://fitmacros.app/methodology`
- `https://fitmacros.app/sitemap.xml`
- `https://fitmacros.app/robots.txt`
- `https://fitmacros.app/ads.txt`

### Six cornerstone guides

- `https://fitmacros.app/articles/how-to-calculate-your-tdee-and-why-most-calculators-get-it-wrong`
- `https://fitmacros.app/articles/how-much-protein-do-you-actually-need-per-day`
- `https://fitmacros.app/articles/cutting-vs-bulking-vs-maintenance-how-to-choose-and-how-long-to-stay`
- `https://fitmacros.app/articles/why-most-macro-trackers-quit-in-week-three-and-how-to-not-be-one-of-them`
- `https://fitmacros.app/articles/meal-prep-for-macro-tracking-the-approach-that-actually-saves-time`
- `https://fitmacros.app/articles/when-to-adjust-your-targets-and-when-to-stay-the-course`

### Wave A guides

- `https://fitmacros.app/articles/how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent`
- `https://fitmacros.app/articles/why-incomplete-food-logging-should-lower-confidence-not-count-as-failed-adherence`
- `https://fitmacros.app/articles/how-to-read-a-weight-trend-without-overreacting-to-daily-scale-changes`
- `https://fitmacros.app/articles/manual-macro-targets-vs-calculator-recommendations-when-each-makes-sense`
- `https://fitmacros.app/articles/what-observed-tdee-means-and-when-you-should-not-trust-it-yet`
- `https://fitmacros.app/articles/why-historical-targets-matter-when-reviewing-old-food-logs`

### Wave B guides

- `https://fitmacros.app/articles/plateau-water-weight-or-logging-noise-what-to-check-before-changing-calories`
- `https://fitmacros.app/articles/protein-is-on-target-but-calories-are-not-how-macro-crowding-happens`
- `https://fitmacros.app/articles/how-to-build-repeat-meals-without-eating-the-exact-same-thing-every-day`
- `https://fitmacros.app/articles/a-30-day-macro-review-what-to-look-at-before-changing-your-plan`

The sitemap must contain the intended **29 canonical indexable URLs only**. `robots.txt` must continue to allow public content while disallowing the existing utility/protected paths. `ads.txt` must continue to contain publisher `pub-1133564146278621`.

## Step 4 — Search Console live inspection priority set

Use Google Search Console **URL Inspection → Test live URL** for this focused priority set instead of repeatedly requesting every URL:

1. `https://fitmacros.app/`
2. `https://fitmacros.app/articles`
3. `https://fitmacros.app/methodology`
4. `https://fitmacros.app/articles/how-to-calculate-your-tdee-and-why-most-calculators-get-it-wrong`
5. `https://fitmacros.app/articles/when-to-adjust-your-targets-and-when-to-stay-the-course`
6. `https://fitmacros.app/articles/how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent`
7. `https://fitmacros.app/articles/what-observed-tdee-means-and-when-you-should-not-trust-it-yet`
8. `https://fitmacros.app/articles/a-30-day-macro-review-what-to-look-at-before-changing-your-plan`

For each page, capture whether the live test can crawl the page, whether indexing is allowed, the Google-selected/user-declared canonical when shown, and any blocking resource or redirect issue.

## Step 5 — sitemap submission and focused indexing requests

In Search Console:

1. Open **Sitemaps** and submit/resubmit `https://fitmacros.app/sitemap.xml`.
2. Confirm the sitemap is accepted and reflects the current public knowledge layer.
3. Request indexing for the focused priority URL set above when the live inspection passes.
4. Do not repeatedly request indexing for every article or spam the same URL with repeated requests.

## Step 6 — maturation evidence

Monitor Search Console after deployment. The LVC-6 gate is evidence-based rather than tied to an arbitrary number of days or traffic threshold.

Before acceptance, record:

| Evidence | Required state | Actual state |
| --- | --- | --- |
| Vercel Production deploy | Latest LVC-6 repository deployed | Pending external confirmation |
| `content:production:validate` | Pass against `https://fitmacros.app` | Pending post-deploy run |
| Homepage live inspection | Crawlable/indexing allowed | Pending Search Console |
| Articles hub live inspection | Crawlable/indexing allowed | Pending Search Console |
| Methodology live inspection | Crawlable/indexing allowed | Pending Search Console |
| Representative cornerstone live tests | Pass | Pending Search Console |
| Sitemap | Submitted/accepted with intended public URLs | Pending Search Console |
| Knowledge-page discovery | Majority of cornerstone/high-priority pages discovered/indexed or showing clear crawl evidence | Pending Search Console |
| AdSense ownership | Verified | Preserve current verified state |
| `VITE_ADSENSE_LIVE_ENABLED` | `false` | Must be reconfirmed in Vercel Production |
| Slot environment variables | Unset | Must remain unset |

Search Console indexing delay by itself is not a code defect. If a priority URL passes Test live URL but remains unindexed, keep the gate open and allow Google time to discover/process the updated site. Investigate code only when live inspection or production verification identifies a concrete crawl, canonical, redirect, noindex, or rendering defect.

## LVC-6 acceptance gate

Phase LVC-6 is complete only when all of the following are true:

- the completed 16-guide/29-route knowledge layer is deployed to Vercel Production;
- all priority production URLs return HTTP 200 with meaningful initial HTML;
- the production crawler validator passes against `https://fitmacros.app`;
- sitemap, robots, canonical, structured-data, and noindex behavior match the intended repository contract;
- Search Console live tests pass for the priority set;
- the majority of cornerstone/high-priority knowledge URLs show discovered/indexed status or clear crawl evidence;
- AdSense ownership remains verified;
- `VITE_ADSENSE_LIVE_ENABLED=false` remains confirmed;
- all five AdSense slot IDs remain unset.

Until that evidence exists, **do not proceed to LVC-7 and do not request another AdSense review.**
