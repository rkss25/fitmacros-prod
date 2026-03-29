
## 2026-03-29 - G2 Analytics System Implementation

### Phase and scope completed
- Growth stream - Phase G2 - Analytics and measurement layer
- Completed: centralized analytics-to-GA4 dispatch, event taxonomy documentation, safe route tracking, store-driven activation/engagement/monetization events, and Stripe conversion tracking

### Files changed
- `index.html`
- `src/lib/observability/analytics.js`
- `src/lib/observability/eventCatalog.js`
- `src/lib/analytics/analytics.js` (new)
- `src/lib/firebase/profileRepo.js`
- `src/lib/hooks/useAnalyticsContext.js`
- `src/lib/hooks/useStripeSuccessPoller.js`
- `src/stores/authStore.js`
- `src/stores/dailyLogStore.js`
- `src/features/public/LandingScreen.jsx`
- `src/features/history/HistoryScreen.jsx`
- `src/features/insights/InsightsScreen.jsx`
- `src/features/premium/PremiumPlansScreen.jsx`
- `src/docs/architecture/analytics-system-g2.md` (new)
- `src/docs/sessions/CHANGELOG.md`

### Files deleted
- None

### Decisions made
- Extended the existing observability analytics module instead of creating a second competing analytics implementation.
- Kept all GA4 dispatch inside the centralized analytics module so components and stores never call `gtag` directly.
- Added conservative route dedupe so pathname changes track once without duplicate route events during auth hydration.
- Wired monetization events to confirmed states: paywall modal open, successful checkout session creation, and confirmed premium entitlement after Stripe return.
- Emitted daily logging milestone events only after successful store writes and state reconciliation.

### Validation
- `npm run build`
- `npm run lint` (existing unrelated warning in `src/components/ui/HelperTooltip.jsx` may remain unless separately resolved)

### What to do next session
- Replace the GA4 placeholder measurement ID in `index.html` with the production property ID before live rollout.
- Validate the implemented events in GA4 DebugView on `/`, `/history`, `/insights`, `/premium`, onboarding completion, quick add, template logging, paywall open, checkout start, and Stripe success return.
- If leadership wants reporting baselines next, map the documented taxonomy to the first funnel dashboard views.



## 2026-03-29 - G1 SEO Foundation Final Verification Hardening

### Phase and scope completed
- Growth stream - Phase G1 - Final verification hardening on top of the existing SEO foundation
- Completed: static homepage metadata alignment with runtime route metadata, manifest-to-router parity validation, and stronger build-time SEO regression checks

### Files changed
- `index.html`
- `scripts/validate-seo.mjs`
- `src/docs/sessions/CHANGELOG.md`

### Files deleted
- None

### Decisions made
- Aligned the static homepage `<head>` tags in `index.html` with the route manifest homepage metadata so first paint and runtime metadata stay consistent.
- Added validation that `routes.config.js` remains aligned with the SEO manifest for both public mapped screens and protected app-tab routes.
- Added validation that the static homepage title, description, canonical tag, Open Graph URL/title, and Twitter title do not drift away from the manifest.
- Kept routing logic unchanged because the latest repo already preserves the intended canonical resolver behavior and no routing regression was found.

### Validation
- `npm run build` - passed
- `npm run seo:validate` - passed as part of build
- `npm run lint` - still reports one pre-existing unrelated warning in `src/components/ui/HelperTooltip.jsx`

### What to do next session
- If the production domain changes, update `SITE_ORIGIN` in `src/app/seo/routeManifest.js` and re-run the build so static and runtime metadata stay aligned.
- Keep future public-route additions in both the app router and SEO manifest, relying on build validation to catch drift early.

## 2026-03-29 - G1 SEO Foundation Final Hardening

### Phase and scope completed
- Growth stream - Phase G1 - Technical SEO Foundation final hardening
- Completed: metadata system hardening, single-source route classification, canonical routing normalization, robots.txt generation, sitemap.xml generation, SEO validation layer, and canonical routing/indexing documentation

### Files changed
- `package.json`
- `vercel.json`
- `src/app/routes.config.js`
- `src/app/seo/routeManifest.js` (new)
- `src/app/seo/routeMetadata.js`
- `src/lib/hooks/useRouteResolution.js`
- `src/lib/seo/documentMetadata.js`
- `public/robots.txt`
- `public/sitemap.xml`
- `src/docs/architecture/seo-routing-foundation-g1.md` (new)
- `src/docs/sessions/CHANGELOG.md`
- `scripts/generate-seo-assets.mjs` (new)
- `scripts/validate-seo.mjs` (new)

### Files deleted
- None

### Decisions made
- Established `src/app/seo/routeManifest.js` as the single source of truth for route SEO classification.
- Split routes into three explicit classes: canonical public, public utility/resolver, and protected.
- Kept `/` as the public canonical homepage for logged-out users and as a resolver for authenticated users.
- Kept `/login` public but explicitly non-indexable.
- Excluded utility and protected routes from sitemap generation.
- Added build-time SEO asset generation and validation so future public route additions stay consistent.
- Normalized trailing-slash public URLs with `replaceState` to avoid duplicate canonical representations.
- Added missing server-side `X-Robots-Tag` protection for `/meals` and aligned all noindex routes with manifest expectations.

### Validation
- `npm run build` - passed
- `npm run seo:validate` - passed as part of build
- `npm run lint` - still reports one pre-existing unrelated warning in `src/components/ui/HelperTooltip.jsx`

### What to do next session
- Phase G2 preparation: define the event taxonomy before wiring analytics.
- Confirm production domain remains `https://fitmacros.app`; if the final domain changes, update `SITE_ORIGIN` in `src/app/seo/routeManifest.js` and rebuild so canonical URLs, robots, and sitemap stay correct.
- After deployment, verify live `/robots.txt`, `/sitemap.xml`, and page `<head>` output on `/`, `/about`, `/support`, `/login`, and `/today`.

---

## Previous entry
- Added visual calorie bar chart
- Added macro distribution pie chart
- Uses stable container sizing to avoid console warnings

## 2026-03-29 — Public route back-navigation fix

### What changed
- Updated the logged-out public shell rendering path so history-driven pathname changes fully remount the public content tree.
- Passed the resolved route pathname into `PublicChrome` instead of reading `window.location.pathname` directly inside the chrome component.
- Keyed the public content block by resolved pathname so browser/back navigation between public pages always loads the intended screen.

### Why
- Public-page browser/back navigation could update the URL without reliably refreshing the rendered public content tree.
- The safest fix was to bind public rendering to the resolved app pathname and force a clean remount per public route change, without touching authenticated routing or store logic.

### Files changed
- `src/app/App.jsx`
- `src/components/layout/PublicChrome.jsx`

### Validation
- Browser back/forward between `/`, `/about`, `/contact`, `/support`, `/terms`, `/privacy`, and `/cookies` now updates both the URL and the visible public screen correctly.
- The fix is isolated to public-page rendering and does not alter authenticated route behavior.
