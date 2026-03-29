## 2026-03-29 - Logged-in More public-page back-navigation fix

### Phase and scope completed
- Routing stability hotfix for authenticated More → public informational pages
- Completed: popstate/store synchronization fix for `/more` and in-screen back-button wiring fix inside `MoreScreen`

### Files changed
- `src/app/App.jsx`
- `src/lib/hooks/useRouteResolution.js`
- `src/stores/uiStore.selectors.js`
- `src/features/more/MoreScreen.jsx`
- `src/docs/sessions/CHANGELOG.md`

### Files deleted
- None

### Decisions made
- Fixed authenticated browser-back behavior from More contextual public pages by explicitly clearing `moreContextScreen` when the resolved browser path is `/more`.
- Kept the routing architecture intact and avoided changing push/replace rules because the bug was stale More contextual state, not URL history mutation itself.
- Corrected `MoreScreen` to use `PublicBackButton` through its supported `onNavigate` contract instead of the unsupported `onBack` prop so the in-screen Back button also returns reliably to the More hub.

### Validation
- Pending in this handoff; recommend manual verification for `/about`, `/support`, `/terms`, and `/privacy` reached from logged-in More, then browser Back to `/more`.

### What to do next session
- If any remaining navigation issue appears outside logged-in More contextual pages, verify whether it is a separate route-resolution case before touching shared routing again.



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
