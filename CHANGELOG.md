
## 2026-03-30 - G2 Analytics DebugView Activation Hotfix

### Phase and scope completed
- Hotfix only - make the existing GA4 analytics layer visible in DebugView without changing event ownership or store-driven logic
- Completed: enabled GA4 `debug_mode` automatically for staging and local environments and aligned the G2 architecture note with the live measurement setup

### Files changed
- `index.html`
- `src/lib/observability/analytics.js`
- `src/docs/architecture/analytics-system-g2.md`
- `src/docs/sessions/CHANGELOG.md`

### Files deleted
- None

### Decisions made
- Kept the existing GA4 bootstrap and live measurement ID in `index.html` because the script was already present in the latest repo.
- Added automatic `debug_mode` for localhost, `127.0.0.1`, `staging.*`, and optional `?ga_debug` sessions so DebugView can show page and product events immediately.
- Added centralized per-event `debug_mode` in `src/lib/observability/analytics.js` for development and staging traffic so all store-driven events remain visible in GA4 DebugView without code hunting or manual console event injection.
- Left event ownership, routing hooks, and store triggers unchanged because the problem was DebugView visibility, not missing instrumentation.

### Validation
- Code-level hotfix prepared against the latest uploaded repo
- Recommended live retest on `https://staging.fitmacros.app` by opening GA4 DebugView and then navigating staging routes after deployment

### What to do next session
- After deployment, verify `page_view`, `premium_viewed`, `history_viewed`, and `insights_opened` appear in DebugView on staging.
- If needed for one-off production troubleshooting, append `?ga_debug` to the URL for the active session and remove it after validation.


## 2026-03-29 - Staging Google Sign-In Popup Header Compatibility Hotfix

### Phase and scope completed
- Hotfix - staging Google sign-in popup compatibility
- Completed: adjusted deployment response headers so Firebase popup auth can keep same-origin frame and opener communication on the FitMacros staging domain

### Files changed
- `vercel.json`
- `src/docs/sessions/CHANGELOG.md`

### Files deleted
- None

### Decisions made
- Replaced the global `X-Frame-Options: DENY` policy with `X-Frame-Options: SAMEORIGIN` so Firebase popup auth can complete the same-origin helper flow without the app root being blocked inside the auth frame handshake.
- Added `Cross-Origin-Opener-Policy: same-origin-allow-popups` globally so popup lifecycle communication required by Firebase auth is not broken by an overly strict opener policy.
- Removed the earlier narrow auth-path exclusion because the live failure showed the main app origin itself was still returning popup-hostile headers.
- Left Firebase rewrites, auth store logic, and routing behavior unchanged because the failure was verified at the deployment-header layer.

### Validation
- Code-level hotfix only in this session
- Requires staging redeploy and browser retest on `https://staging.fitmacros.app/login`

### What to do next session
- After redeploy, verify Google sign-in on staging in a fresh incognito window.
- If sign-in still fails, inspect live response headers for `/` and `/__/auth/handler` and verify `staging.fitmacros.app` remains in Firebase Auth authorized domains.

## 2026-03-30 - Staging Google Sign-In Header Hotfix

### Phase and scope completed
- Hotfix only - restore staging Google popup sign-in without touching auth store logic or route logic
- Completed: exempted Firebase same-site auth helper paths from the global `X-Frame-Options: DENY` header so popup auth can complete on the staging custom domain

### Files changed
- `vercel.json`
- `src/docs/sessions/CHANGELOG.md`

### Files deleted
- None

### Decisions made
- Kept the existing `\/__/auth\/(.*)` rewrite intact because the helper path itself was already correct.
- Narrowed the global security-header rule from `\/(.*)` to `/((?!__/auth/).*)` so the Firebase auth helper path is not served with `X-Frame-Options: DENY`.
- Left auth store, popup/redirect selection logic, and routing behavior unchanged because the failure was introduced by deployment headers, not app logic.

### Validation
- Manual root-cause verification from staging browser console confirmed `X-Frame-Options: DENY` was blocking the Firebase auth helper iframe/opener flow on `\/__/auth\/*`.
- After redeploy, retest Google sign-in on staging using the same custom-domain flow.

### What to do next session
- After the redeploy, confirm Google sign-in succeeds on `https://staging.fitmacros.app`.
- If sign-in still fails after the header fix, verify `staging.fitmacros.app` is present in Firebase Authentication authorized domains and re-check live response headers on `\/__/auth\/iframe`.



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
