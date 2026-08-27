# AdSense LVC-6 production, indexing, and maturation gate

_Last updated: 2026-08-25_

This document is the operational evidence record for Phase LVC-6 of the fitmacros AdSense low-value-content corrective plan. LVC-6 is not another content-development phase. It verifies the completed LVC-1 through LVC-5 public knowledge layer on the production domain and waits for Google Search Console evidence that Google has discovered the new state before any AdSense resubmission.

## LVC-6 source of truth

- Repository ZIP entering LVC-6: `fitmacros_adsense_lvc5_content_quality_guardrails_full_repo.zip`
- Repository SHA-256: `618b7fb7f26eff5a4984f22ce973265d4f9398e48230dc64b725518f7773a132`
- Intended indexable public routes: **29**
- Intended long-form public guides: **16**
- Public noindex utility routes: **5**
- Protected/noindex application routes: **11**
- Live AdSense switch: **must remain false**
- AdSense placement slot IDs: **must remain unset**
- Firebase deployment: **not required**
- Native Capacitor sync: **may remain deferred until later native testing**

The deployed LVC-6 repository already contains structural, prerender, SEO, and production-crawler validation, including `npm run content:production:validate`. No separate GitHub Actions workflow was part of the production LVC-6 deployment.

## Gate status

Current state: **COMPLETE — Production is live and the focused Search Console discovery/index evidence gate was satisfied on 2026-08-25.**

The deployment owner confirmed on 2026-08-25 that the LVC-6 production/indexing-gate repository is live in Vercel Production. Repository validators cover deterministic crawl/SEO contracts, while Search Console supplies Google's authenticated discovery/index evidence.

The private Search Console evidence boundary was completed interactively on 2026-08-25. Search Console evidence must still be treated as authenticated account data and must not be replaced with a public `site:` query in future reviews.

## Production verification boundary

The deployed LVC-6 repository exposes the crawler-oriented command:

```bash
npm run content:production:validate
```

That validator checks the public Articles hub and article crawl contract against `https://fitmacros.app` by default. The broader release-owned SEO/content validators protect the complete 29-route manifest, sitemap, canonical, static rewrite, structured-data, noindex, and content contracts before deployment.

The later experimental GitHub Actions automation was **not** deployed and is not part of the corrected LVC-7 source of truth. LVC-6 acceptance rests on the production deployment confirmation plus the Search Console evidence captured below, not on an undeployed workflow.

## Local/pre-deployment verification

The same validator can still be run against a local Vercel-like server by setting:

```bash
FITMACROS_PUBLIC_CONTENT_BASE_URL=http://127.0.0.1:<port> \
node ./scripts/validate-public-content-production.mjs
```

Local success proves the validator and generated build contract. Production deployment confirmation and Search Console evidence remain the external production evidence sources.

## Search Console evidence — external account boundary

Search Console is the one remaining external account surface. The repository cannot truthfully know Google-selected canonical, indexing state, last crawl, discovery source, sitemap-processing state, or URL Inspection results without authenticated Search Console API/account access.

The focused priority set remains:

1. `https://fitmacros.app/`
2. `https://fitmacros.app/articles`
3. `https://fitmacros.app/methodology`
4. `https://fitmacros.app/articles/how-to-calculate-your-tdee-and-why-most-calculators-get-it-wrong`
5. `https://fitmacros.app/articles/when-to-adjust-your-targets-and-when-to-stay-the-course`
6. `https://fitmacros.app/articles/how-to-tell-whether-your-calorie-target-is-wrong-or-your-execution-is-inconsistent`
7. `https://fitmacros.app/articles/what-observed-tdee-means-and-when-you-should-not-trust-it-yet`
8. `https://fitmacros.app/articles/a-30-day-macro-review-what-to-look-at-before-changing-your-plan`

For LVC-6 acceptance, Search Console should show that priority pages are crawlable/indexing-allowed and that the majority of cornerstone/high-priority knowledge pages are discovered/indexed or otherwise have clear Google crawl evidence. The submitted sitemap should reflect the current 29 canonical URLs.

Do not interpret normal indexing delay as a code defect when repository validation and Search Console live inspection show a healthy page. Investigate code only when Search Console or production verification identifies a concrete canonical, noindex, redirect, HTML, structured-data, sitemap, or routing problem.

## Evidence state

| Evidence | Required state | Actual state |
| --- | --- | --- |
| Vercel Production deploy | LVC changes live | **Confirmed on 2026-08-25** |
| Production crawler validation | Repository-owned technical verification command available | **`content:production:validate` preserved in deployed LVC-6 repository** |
| 29 canonical public routes | Shared production/crawler contract | **Protected by repository validator; sitemap reported 29 discovered pages** |
| 16 articles | Shared Article schema/content/discovery contract | **Protected by repository validator; representative cornerstone/Wave A/Wave B URLs passed live inspection** |
| noindex routes | 5 public utility + 11 protected routes remain noindex | **Protected by repository validator; no Search Console evidence of protected-route indexing introduced** |
| sitemap / robots / ads.txt | Exact repository contract | **Sitemap submitted successfully with 29 discovered pages; ads.txt/publisher identity preserved** |
| Search Console live inspection | Priority URLs crawlable/indexing allowed | **PASS across homepage, hub, Methodology, cornerstone, Wave A, and Wave B representative set** |
| Search Console sitemap | Current sitemap submitted/processed | **Success — 29 discovered pages on 2026-08-25** |
| Knowledge-page discovery | Priority pages discovered/indexed or clearly crawlable | **Homepage indexed; hub/trust/content samples live-tested successfully and priority indexing requested** |
| AdSense ownership | Verified | **Verified** |
| `VITE_ADSENSE_LIVE_ENABLED` | `false` | **Preserved** |
| Slot environment variables | Unset | **Preserved** |

## LVC-6 acceptance gate

Phase LVC-6 is complete only when all of the following are true:

- the completed 16-guide/29-route knowledge layer is live in Vercel Production;
- the deployed repository preserves the production crawler validator and Search Console live inspection shows the representative production pages are crawlable/indexing-allowed;
- sitemap, robots, canonical, Article schema, AdSense ownership meta, noindex behavior, and absence of public live-ad runtime match the repository contract;
- Search Console evidence shows the priority pages are crawlable/indexing-allowed;
- the majority of cornerstone/high-priority knowledge URLs show discovered/indexed status or clear crawl evidence;
- AdSense ownership remains verified;
- `VITE_ADSENSE_LIVE_ENABLED=false` remains in force;
- all five AdSense placement slot IDs remain unset.

The Search Console evidence gate was satisfied on 2026-08-25 and LVC-6 is closed. LVC-7 subsequently completed the AdSense resubmission. Keep this document as the durable LVC-6 evidence record; do not reopen the phase unless a concrete crawl/indexing defect is discovered.
