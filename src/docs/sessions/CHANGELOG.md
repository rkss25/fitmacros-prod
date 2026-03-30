## 2026-03-30 - Login Screen Legal Copy and Card Cleanup

### Phase and scope completed
- UI cleanup only - login screen refinement
- Completed: removed the extra informational cards from the login form column and added explicit legal consent wording for Terms and Privacy directly under the Google sign-in action

### Files changed
- `src/features/auth/LoginScreen.jsx`
- `src/docs/sessions/CHANGELOG.md`

### Files deleted
- None

### Decisions made
- Removed the `Public flow` and `Auth` mini-cards because they were extra UI noise on the login entry surface and not required for task completion or legal coverage.
- Added a clear legal sentence stating that signing in means agreement to FitMacros Terms and Privacy, with both links remaining navigable through the existing public navigation helper.
- Kept the existing support/legal link row below the CTA so the user can still access Terms, Privacy, and Support directly from the login page.
- Left Google auth flow, analytics behavior, and the secondary product-value panel unchanged because the request was limited to the login form content.

### Validation
- Code-level change only in this session
- Expected UI result: the two mini-cards no longer render and the legal consent sentence appears below the sign-in button

### What to do next session
- If the login page needs further simplification, review the right-side product value panel separately instead of mixing that change into this legal-copy cleanup.



## 2026-03-30 - Today Highlights Widget Replacement and Grid Stability

### Phase and scope completed
- Dashboard UI refinement - replace the legacy Macros card on Today with the new Highlights widget area
- Completed: donut widget cards for Calories / Protein / Carbs / Fat / Macro split, Manage modal, fixed-width widget grid, and odd-count add placeholder behavior

### Files changed
- `src/features/dashboard/DashboardScreen.jsx`
- `src/features/dashboard/components/HighlightsSection.jsx`
- `src/features/dashboard/lib/highlightsWidgets.jsx`
- `src/docs/architecture/manual-test-plan.md`
- `src/docs/sessions/CHANGELOG.md`

### Files deleted
- None

### Decisions made
- Replaced the old Today Macros card instead of layering a second nutrition section below it.
- Kept widget shaping inside a dedicated dashboard widget-definition file so copy, icons, and chart data stay centralized.
- Matched the Highlights header to the existing CALORIES eyebrow style and kept Manage as small blue text to signal clickability without adding another button surface.
- Locked widget cards to equal widths and used a subtle add placeholder when the active count is uneven so the last card never stretches.
- Corrected icon intent to chicken leg for Protein and avocado for Fat, and kept Macro split percentages on one primary line.

### Validation
- `npx eslint src/features/dashboard/DashboardScreen.jsx src/features/dashboard/components/HighlightsSection.jsx src/features/dashboard/lib/highlightsWidgets.jsx` - passed
- `npm run build` - passed

### What to do next session
- If widget management needs premium gating later, add that inside the Manage modal flow without changing the dashboard card layout.
- If desktop density needs tuning, adjust only the column breakpoints in `HighlightsSection.jsx` instead of changing widget internals.

## 2026-03-30 - G2 Analytics Delivery Hygiene and Monetization Event Alignment

### Phase and scope completed
- Growth stream - Phase G2 - analytics delivery cleanup and business-event alignment on top of the existing centralized tracking layer
- Completed: GA4 destination filtering, DebugView-safe staging/local config, monetization event correction for Stripe billing portal usage, and G2 documentation alignment with the actual deployed setup

### Files changed
- `index.html`
- `src/features/premium/PremiumPlansScreen.jsx`
- `src/lib/observability/analytics.js`
- `src/lib/observability/eventCatalog.js`
- `src/docs/architecture/analytics-system-g2.md`
- `src/docs/sessions/CHANGELOG.md`

### Files deleted
- None

### Decisions made
- Kept `src/lib/observability/analytics.js` as the centralized source of truth instead of creating a parallel GA layer.
- Classified analytics events by destination so internal operational telemetry remains in observability while business funnel events continue to flow into GA4.
- Stopped mirroring internal-only fields such as raw `userId`, internal `name`, and `occurredAt` into GA4 payloads.
- Enabled `debug_mode` automatically for localhost and staging sessions so DebugView validation is reliable without manual console workarounds.
- Corrected the Premium manage-subscription action so it emits `billing_portal_opened` instead of incorrectly inflating `checkout_started`.
- Updated the G2 documentation to reflect the real live GA4 measurement ID and the current destination model.

### Validation
- Manual verification from GA4 DebugView confirmed that route and landing events are reaching GA4.
- Build was not executed in this container because the local Vite binary is unavailable in the current environment (`vite: not found`).

### What to do next session
- Validate the full G2 funnel in GA4 DebugView: `signup_completed`, `onboarding_completed`, `first_macro_logged`, `premium_viewed`, `paywall_opened`, `checkout_started`, `purchase_completed`, and `billing_portal_opened`.
- If leadership dashboards are the next step, create GA4 explorations or Looker Studio views from the now-clean business event set.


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

---

## Highlights management composer + drag reorder polish

### What changed
- Swapped the Highlights management overlay to the shared `BottomComposer` pattern.
- Reused the shared compact utility button treatment for the dashboard **Manage** action.
- Simplified management rows so active widgets no longer tint the full row; rows now rely on lightweight **Active** / **Add** / **Full** status text only.
- Increased the dashboard highlight widget cap from 6 to 8.
- Added direct drag-to-reorder support on the Highlights grid so ordering happens on the live UI rather than inside Manage.

### Files changed
- `src/features/dashboard/components/HighlightsSection.jsx`
- `src/features/dashboard/lib/highlightsWidgets.js`
- `src/docs/architecture/manual-test-plan.md`
- `src/docs/sessions/CHANGELOG.md`

### Validation
- `npx eslint src/features/dashboard/components/HighlightsSection.jsx src/features/dashboard/lib/highlightsWidgets.js` - passed
- `npm run build` - could not complete in the container because the environment does not currently have `vite` installed (`sh: 1: vite: not found`)

## 2026-03-30 — Highlights drag hotfix
- fixed `Card` to forward native DOM props like `draggable`, `onDragStart`, `onDragOver`, `onDrop`, and `title` so live widget reordering on the Highlights grid works as implemented
- kept the change scoped to the shared card primitive because the drag handlers were being swallowed before they could reach the rendered DOM node
