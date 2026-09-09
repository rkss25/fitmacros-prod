# Phase 1F — Expo Router and web route architecture

Last updated: 2026-09-08

> **Current checkpoint disposition — 2026-09-08:** Phase 1E–1J are accepted at the user-approved audited checkpoint. Any older text below describing recursive/chained validation, deferred acceptance, or a requirement to rerun already-proven prerequisite phases is retained only as historical evidence. Current validation is phase-local and proportional; `docs/migration/react-native/VALIDATION-MATRIX.md` and `PHASE-1E-J-CODE-AUDIT.md` record the controlling policy/evidence.

Controlling source: `fitmacros_react_native_universal_migration_master_plan_2026-09-03.pdf`, section 6.6.

Phase 1F finalized the universal route architecture without itself migrating public-page presentation, authentication/session behavior, or protected product screens. Phase 1G has since been explicitly authorized and now consumes the Phase 1F public route boundary; this document preserves the Phase 1F checkpoint as historical architecture evidence. The current React/Vite application remains the production/reference implementation until the later parity/cutover gates.

## Entry condition and Phase 1E status

On 2026-09-07 the user explicitly instructed the migration to treat Phase 1E as accepted for sequencing purposes and to continue into Phase 1F, while keeping the deferred formal Workflow 1 validation requirement. This is a user-approved sequencing exception, not a fabricated validation result.

Phase 1E implementation remains intact and its formal command is still:

```text
npm run migration:phase1e:validate
```

The Phase 1F formal gate intentionally chains Phase 1E first so the deferred prerequisite can be proven when dependency-backed validation is run later.

## Phase 1F requirement ledger

| # | Master-plan requirement | Current Phase 1F implementation | State |
| ---: | --- | --- | --- |
| 1 | Map every existing canonical route into Expo Router groups without changing public URLs | Existing `src/app/(public)`, `(auth)`, `(onboarding)` and `(protected)` route files are retained and audited against the verified legacy route manifest/runtime paths. `src/navigation/routes/routeContract.ts` records 32 static runtime paths plus the `/articles/[slug]` dynamic shape without exposing route-group names. | **candidate — implemented** |
| 2 | Preserve protected/noindex behavior; protected routes must not become indexable user content | The universal route contract marks public utilities/auth/onboarding/protected/context routes `noindex`; `RouteSeo.web.tsx` preserves route-scoped robots/canonical behavior; auth/protected/onboarding route-group layouts now render that metadata **before** `AuthRouteBoundary` so static export cannot lose crawler protection while auth is restoring; runtime-only fallback metadata stays noindex; `vercel.expo-preview.json` also carries HTTP `X-Robots-Tag` coverage. | **candidate — implemented; real export rerun pending** |
| 3 | Use route groups for public, auth, onboarding and protected shells without exposing group names in URLs | Expo Router groups remain under `src/app/(public)`, `(auth)`, `(onboarding)` and `(protected)`. The route contract and validator reject group tokens in path contracts. `/more` remains intentionally absent because it is not a verified canonical runtime route. | **candidate — implemented** |
| 4 | Use `generateStaticParams` for known article slugs | `src/app/(public)/articles/[slug].tsx` exports `generateStaticParams`; `src/web/seo/articleStaticParams.ts` derives the exact static slug set from the existing article registry. Current registry count is 16. | **candidate — implemented** |
| 5 | Create `src/app/+html.tsx` for web-only global head requirements and validated provider bootstrap placement | The existing `+html.tsx` is retained as the global web-head owner for viewport, PWA manifest/icons, theme/mobile metadata, font preconnects and static AdSense account verification. Route-specific canonical/robots/title remain outside the global head. AdSense/GA runtime scripts are deliberately not initialized unconditionally here; consent-gated provider activation remains Phase 1J. | **candidate — implemented/verified groundwork** |
| 6 | Keep native navigation structure decoupled from web layout | `RouteGroupShell` resolves through platform files. Web uses `PlatformRouteShell.web.tsx`; native uses `PlatformRouteShell.native.tsx` with safe-area ownership. Web PWA bootstrap resolves to a native no-op. No route shell uses scattered `Platform.OS` business logic. | **candidate — implemented/verified groundwork** |
| 7 | Preserve deep-link intent so canonical web routes can later map to native links | `src/navigation/routes/deepLinkIntent.ts` resolves canonical pathnames into platform-neutral route intent through the shared route contract, including dynamic article paths. It intentionally does not bind providers, schemes, universal links or App Links; those mechanics remain Phase 2. | **candidate — implemented** |

## Verified route surface

The universal path contract contains:

- 13 indexable static public paths;
- 4 public utility/noindex paths;
- `/login` as the auth/noindex route;
- `/onboarding` as the onboarding/noindex route;
- 11 canonical protected/noindex routes;
- 2 verified authenticated runtime-context noindex routes: `/feedback` and `/install-app`;
- one dynamic public article route shape, statically enumerated from 16 known article slugs.

The historical Vercel `/more` noindex header is preserved in configuration but `/more` is not promoted into the Expo route tree because current code does not verify it as a canonical runtime route.

## Architecture boundaries

Phase 1F owns routing/navigation contracts only:

- `src/app/**` owns file-based Expo Router route placement and group layouts;
- `src/navigation/routes/**` owns shared path classification and future deep-link route intent;
- `src/navigation/shells/**` owns platform route framing;
- `src/web/seo/**` remains the web-only metadata bridge during the dual-runtime window;
- `src/app/+html.tsx` owns global web-head structure;
- public content migration remains Phase 1G;
- auth/session routing behavior remains Phase 1H;
- protected feature behavior remains Phase 1I;
- provider-specific web analytics/AdSense bootstrap remains Phase 1J;
- production Vercel ownership remains unchanged until the later cutover phase.

No feature UI was migrated by the Phase 1F checkpoint itself. After the user authorized Phase 1G, only `(public)` placeholders were legitimately replaced by `PublicRouteScreen`; Phase 1H has since replaced only the auth `/login` placeholder and added shared session gates; onboarding/protected feature placeholders remain intentional for Phase 1I. The route/foundation validators were evolved narrowly to permit this approved public boundary without weakening later-phase guards.

## Phase 1F validation contract

Source/static route-architecture gate:

```text
npm run migration:phase1f:source:validate
```

Focused route/deep-link contract tests:

```text
npm run migration:phase1f:test
```

Formal Phase 1F gate:

```text
npm run migration:phase1f:validate
```

The formal command chains the deferred Phase 1E gate, Phase 1F source validation, focused route tests, TypeScript, and a real Expo static web export with existing SEO/PWA/static-route validation. This proves route architecture and static output without retroactively claiming that Phase 1F itself migrated public-page or protected-feature parity.

**Sequencing state:** after reviewing this delivery and confirming all seven Phase 1F items were delivered, the user explicitly authorized Phase 1G on 2026-09-07. Therefore Phase 1F is accepted for sequencing; `npm run migration:phase1f:validate` remains a deferred formal evidence requirement and is chained by the Phase 1G formal command.

## Current validation evidence

Current evidence through 2026-09-08:

- `npm run migration:phase1e:validate` — **PASS end to end**;
- Phase 1F source/routing validation — **PASS**;
- Phase 1F focused tests — **PASS: 2/2 files, 8/8 tests**;
- repository `tsc --noEmit` at the Phase 1F gate — **PASS**;
- real Expo static bundling/export — **PASS through bundle + 100 static routes + `dist/` + service-worker stamp**;
- post-export SEO validation — **FAIL on 12 missing auth/protected robots directives**, traced to `RouteSeo` being behind the restoring auth boundary;
- current corrective source guards — **PASS**, with auth/protected/onboarding SEO now layout-owned above `AuthRouteBoundary`.

A real `npm run expo:web:build` rerun is still required to prove the exported HTML correction. Formal Phase 1F acceptance is not claimed until that command passes in the dependency-capable environment.

## Stop boundary

Phase 1F stopped at route architecture. The user subsequently authorized Phase 1G public-page migration after reviewing the complete Phase 1F delivery, so Phase 1F is accepted for sequencing while its formal command remains deferred. Phase 1F still did not authorize Phase 1H auth/session migration, Phase 1I protected feature migration, Phase 1J provider integration, production Vercel cutover, native universal-link/App-Link configuration, native provider activation, Firebase changes, Brain changes, or generated native project work.
