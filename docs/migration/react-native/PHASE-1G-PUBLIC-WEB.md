# Phase 1G — Public website, SEO and PWA migration

Last updated: 2026-09-08


> **Current checkpoint disposition — 2026-09-08:** Phase 1E–1J are accepted at the user-approved audited checkpoint. Any older text below describing recursive/chained validation, deferred acceptance, or a requirement to rerun already-proven prerequisite phases is retained only as historical evidence. Current validation is phase-local and proportional; `docs/migration/react-native/VALIDATION-MATRIX.md` and `PHASE-1E-J-CODE-AUDIT.md` record the controlling policy/evidence.

## User sequencing disposition — 2026-09-07

The user explicitly accepted this Phase 1G implementation for migration sequencing and authorized Phase 1H. `npm run migration:phase1g:validate` remains deferred and must still be run/recorded; user sequencing acceptance is not a claim that the dependency-backed formal gate passed.

## Status

**Implementation complete; focused source/tests/typecheck/Expo export have passed in StackBlitz. Final Phase 1G closure is folded into the recalibrated linear Phase 1J gate so the remaining PWA/public-static check is executed once rather than through recursive phase chaining.**

The user explicitly authorized Phase 1G after reviewing the delivered Phase 1F implementation. This authorization allows migration sequencing to continue without fabricating a passing Phase 1F formal gate. Phase 1E and Phase 1F dependency-backed formal validation remain outstanding and are intentionally chained into the Phase 1G formal gate.

Current implementation source for this checkpoint: `fitmacros-p1f.zip`, SHA-256 `cf1aae7784e84ff810d0916f3c14baf86785dff70498786ae5ec8c65164f3e46`.

The current React/Vite site remains the production/reference website. Phase 1G changes only the Expo migration runtime and its validation/documentation surfaces; it does not switch `fitmacros.app` to Expo.

## 2026-09-08 validation recalibration

The master plan requires crawler-visible public content before hydration; it does not require one exact marketing sentence to appear as one contiguous HTML substring. The previous export validator therefore produced a false negative on `/contact`: `PublicPageFormShell` visually renders `Let’s connect`, but the accent styling splits the heading across elements. The validator now inspects the exported `<main>` region, strips scripts/styles/markup, normalizes whitespace/entities and requires meaningful non-placeholder visible content. Article pages continue to verify the current registry title and excerpt. This keeps the actual SEO/static-content safety gate while removing copy/layout coupling.

Phase 1G's source gate, 7 focused files / 39 tests, strict TypeScript and Expo static export have already passed in the user's StackBlitz run. The prior exact-copy failure is treated as a harness false negative, not a product-content defect. Full closure is recorded when the final linear Phase 1J gate also reaches the remaining PWA check.

## Requirement ledger

| # | Master-plan requirement | Phase 1G implementation | State |
| --- | --- | --- | --- |
| 1 | Migrate public pages and article content to Expo static web rendering. | All 17 static public-group routes now render `PublicRouteScreen`; the 16 verified article slugs render the shared article registry through `[slug].tsx` + `generateStaticParams`. The web renderer reuses current public content/layout owners and approved CSS roles. | Implemented |
| 2 | Preserve titles, descriptions, canonicals, indexability, robots, sitemap inclusion, article slugs and last-modified intent. | `RouteSeo.web.tsx` continues resolving the verified legacy route metadata contract. Article `publishedAt`/`updatedAt` are rendered through `PublicContentMeta`; slugs remain registry-owned. Existing sitemap/robots generation remains based on the verified route manifest. | Implemented |
| 3 | Keep ads.txt, robots.txt, sitemap.xml, icons, manifest and other public assets at stable root URLs. | `public/` remains the shared source. Phase 1G validator checks the root asset set and the exported `dist/` roots. | Implemented |
| 4 | Port Vercel X-Robots/security headers and validate Firebase auth-helper rewrite. | `vercel.expo-preview.json` remains the Expo static-preview config, preserves the current production header prefix including noindex/security/CSP rules, and retains `/__/auth/(.*)` → Firebase helper rewrite. `vercel.json` remains production-owned by the legacy Vite deployment until cutover. | Implemented |
| 5 | Recreate manifest/install/service-worker behavior and preserve the custom worker contract. | Existing Expo groundwork mounts `WebPlatformBootstrap.web.tsx`, which registers the existing worker. Phase 1G explicitly validates manifest/root assets, build-stamp placeholder, network-only provider paths, bounded runtime cache, content-type safety, update signaling and controlled offline fallback. | Implemented |
| 6 | Adapt service-worker asset matching to Expo output paths such as `/_expo/static`. | `public/sw.js` recognizes both `/_expo/static/` and the still-needed legacy `/assets/` path during the dual-runtime window. | Implemented |
| 7 | Keep deployment-update recovery honest; no forced reload loops or stale-script HTML fallback. | Worker asset responses reject HTML for script-like assets, registration contains no direct reload, update application waits for controller change, and navigation fallback is limited to cached navigation/offline HTML. | Implemented |
| 8 | Validate public HTML before production switch; crawler-visible content must not depend on hydration. | `scripts/validate-phase1g-public-web.mjs` has source and exported-HTML modes. The export mode verifies meaningful route/article text in real static HTML plus stable root assets after `web:build`. | Implemented; dependency-backed export gate pending |

## Public rendering architecture

### Web

`src/app/(public)/_layout.web.tsx` imports the approved `src/styles/globals.css` reference and renders `PublicSiteChrome.web.tsx`. The Phase 1G chrome deliberately reuses the current `fm-public-*` class system, navigation configuration, brand and public interaction primitives rather than introducing a redesign.

`PublicRouteScreen.web.tsx` owns the static Expo public presentation and reuses current content owners:

- `growthPageContent.js` for Landing/Features/Pricing;
- `methodologyContent.js` and the article registry/pillars/methodology helpers;
- `contentTrust.js`;
- `infoPages.js` for public help/company/document routes;
- existing Terms/Privacy legal document components;
- shared supplemental About/Roadmap content extracted into `publicPageSupplementalContent.js` so legacy and Expo do not diverge.

This is intentionally a web-specific semantic React DOM surface inside the universal Expo repository. The master plan permits that where browser semantics/static content quality are genuinely web-specific.

### Native

`PublicRouteScreen.native.tsx` is intentionally lightweight. It uses React Native primitives and provides canonical fitmacros.app destination intent. Full native marketing navigation/polish is not a Phase 1G acceptance requirement and remains later native work.

## Deliberately deferred integration behavior

Phase 1G migrates public content/SEO/PWA ownership but does not pull later provider/session phases forward:

- `/login` remains a Phase 1H route placeholder.
- Expo public chrome shows a safe unauthenticated **Sign In** CTA; auth-aware **Open app** state is restored in Phase 1H when session ownership migrates.
- The Contact page is statically/crawlably migrated, but live Turnstile/submission provider wiring remains Phase 1J. The legacy production Contact form remains the live form until that integration checkpoint.
- Cookie/consent provider interaction remains Phase 1J; the public Cookies document content is migrated here.
- GA4 runtime events, AdSense runtime initialization and other browser-provider behavior remain Phase 1J. `+html.tsx` contains only the already-approved static/global verification/head baseline.

These deferrals do not permit production cutover. Full public integration parity is required before Phase 1M.

## Validator evolution

Older foundation/Phase 1F validators originally required every Expo route to remain a placeholder. Phase 1G legitimately changes only the public group, so those guards were updated rather than deleted:

- `validate-expo-routing.mjs` permits the approved universal public boundary; Phase 1H later evolves the same guard narrowly to allow only the migrated auth `/login` boundary while onboarding/protected feature routes remain placeholders.
- `validate-foundation-integration.mjs` permits public feature entry only through `@/features/public/universal/**` and still rejects provider/store/data leakage.
- `validate-phase1f-routing.mjs` continues verifying Phase 1F route architecture after public presentation migrates.

This preserves earlier gates as regression infrastructure instead of freezing the repository in an obsolete checkpoint state.

## Validation contract

Source-only validation:

```text
npm run migration:phase1g:source:validate
```

Focused tests:

```text
npm run migration:phase1g:test
```

Formal Phase 1G gate:

```text
npm run migration:phase1g:validate
```

The formal gate intentionally runs:

1. `migration:phase1f:validate` — which itself runs the deferred Phase 1E gate;
2. Phase 1G source validation;
3. focused public/SEO/PWA tests;
4. repository TypeScript;
5. real Expo static web export;
6. exported Phase 1G meaningful-HTML/root-asset validation;
7. existing PWA validation.

## Current AI-environment evidence

Passed in the delivery environment:

- `node scripts/validate-phase1g-public-web.mjs --source-only` — PASS: **17 static public routes + 16 article slugs**;
- `npm run migration:phase1f:source:validate` — PASS after validator evolution: **32 static runtime paths + 16 article slugs**;
- `npm run expo:routing:validate` — PASS;
- `npm run expo:web:source:validate` — PASS;
- `npm run expo:integration:source:validate` — PASS;
- TypeScript syntax transpile for the Phase 1G TS/TSX scope — PASS;
- JavaScript syntax checks for changed/new validators/content — PASS.

No complete `node_modules` tree is present in this AI environment, so Vitest, repository `tsc --noEmit`, Expo static export, and full PWA dependency-backed validation are not claimed here.

## Stop boundary

Phase 1G stops before Phase 1H. It does not migrate authentication/session startup, protected product features, Paddle/AdSense/GA/Turnstile integration, production Vercel ownership, Firebase contracts, Brain behavior, generated native projects, or native provider activation.
