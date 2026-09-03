# fitmacros React Native migration status

Last updated: 2026-09-03

## Current migration phase

**Phase 1B.2 — universal routing and platform shells only**

Status: **implemented as the current checkpoint candidate; routing/foundation static validation passes. Dependency-backed post-edit validation and native compile/device validation remain to be rerun where the environment permits.**

Phase 1B.2 establishes the final standard Expo Router namespace and routing-shell architecture without migrating product screens, business logic, Firebase providers, Brain calculations, billing, ads, analytics, PWA behavior, or production deployment.

## Source-of-truth checkpoint

- Full repository input: `fitmacros_react_native_migration_phase1b1_expo_universal_foundation_full_repo_2026-09-03.zip`
- Input repository SHA-256: `c64f9c072bc7e082a0447c0da17762897099479b64891c89ea7a0692d0eed9fc`
- StackBlitz dependency state supplied by the user after `npm install` and `expo install --check`:
  - `package.json` SHA-256: `6e83a397464ab963d27e2fe9658dad5d72845d8a90000fb483426d6ae3b2fd61`
  - `package-lock.json` SHA-256: `f296fb703c2c4f7365471d9bc43064180a7b857f922e359a793c9f2ab83cfc91`
- The user-provided package files supersede the older package files inside the Phase 1B.1 ZIP and are the dependency source of truth for this checkpoint.
- Uploaded archives contain no `.git` metadata, so Git branch/tag operations cannot be truthfully performed or verified here.

The actual GitHub-backed workspace must continue to preserve the immutable pre-migration recovery point and migration branch required by `CHECKPOINTS.md`.

## Current production/reference architecture

**React + Vite + Capacitor remains the live production/reference architecture.**

The routing namespace changed only to free the standard Expo Router path:

- `src/main.jsx` still owns the Vite bootstrap and now imports `src/legacy-app/App.jsx`.
- `src/legacy-app/**` contains the current React/Vite orchestration, route configuration, SEO route manifest, and current navigation helpers formerly under `src/app/**`.
- `src/components/**`, `src/features/**`, `src/stores/**`, `src/lib/**`, `src/core/engine/**`, and `src/domain/**` remain the current product implementation.
- `capacitor.config.json`, committed `ios/**`, and committed `android/**` remain the current Capacitor native reference projects.
- `public/sw.js`, `public/manifest.webmanifest`, current Vite SEO/prerender scripts, and `vercel.json` remain the production Web/PWA owners.
- Firebase, Functions, Firestore rules/indexes, Storage rules, Brain/domain, Paddle, RevenueCat Capacitor, ads, consent, and analytics implementations are unchanged.

No production cutover or deployment is part of Phase 1B.2.

## Phase 1B.1 dependency blocker closure

The previous lockfile blocker is closed by user-provided StackBlitz evidence:

- `npm install` completed successfully and generated an Expo-aware lockfile.
- the existing Vite development server started successfully afterward.
- the Phase 1B.1 source validator passed.
- `expo config --type public` parsed the universal config successfully.
- `expo install --check` identified React Native `0.86.2` as incompatible with the installed Expo SDK 57 line and corrected it to `0.86.3`.
- the resulting updated `package.json` and `package-lock.json` were supplied and incorporated into this checkpoint.

The same `expo-doctor` run found:

1. an ESM/CommonJS Metro config loader error — **fixed in Phase 1B.2 by moving to `metro.config.cjs`**.
2. a mixed-repository warning because committed `ios/` and `android/` still exist — expected while Capacitor remains live/reference; **Phase 1B.2 adds `.easignore` so future EAS/CNG uploads exclude those legacy directories**.
3. Expo config schema lookup failure caused by an online fetch/socket failure — rerun required.
4. React Native Directory lookup failure caused by an external server response — rerun required.

A fresh dependency-capable `expo-doctor` run after the Phase 1B.2 edit is still required before Doctor can be called clean.

## Phase 1B.2 routing foundation now present

| Area | Verified implementation | Status |
| --- | --- | --- |
| Expo Router root | standard `src/app/` | implemented; Phase 1B.1 custom root removed |
| Root navigation | `src/app/_layout.tsx` using Expo Router `Stack` + `SafeAreaProvider` | implemented |
| Public route group | `src/app/(public)/**` | implemented as routing-only placeholders |
| Auth route group | `src/app/(auth)/**` | implemented with `/login` placeholder |
| Onboarding route group | `src/app/(onboarding)/**` | implemented with `/onboarding` placeholder |
| Protected route group | `src/app/(protected)/**` | implemented as routing-only placeholders |
| Article route shape | `src/app/(public)/articles/[slug].tsx` | implemented; static params/SEO belong to 1B.3 |
| Not-found route | `src/app/+not-found.tsx` | implemented placeholder |
| Shared route placeholder | `src/navigation/RoutePlaceholder.tsx` | implemented; deliberately non-product |
| Shared shell contract | `src/navigation/shells/RouteGroupShell.tsx` | implemented |
| Web shell | `PlatformRouteShell.web.tsx` | implemented; browser framing only |
| Native shell | `PlatformRouteShell.native.tsx` | implemented with safe-area framing |
| Metro | `metro.config.cjs` | corrected for root ESM compatibility |
| CNG/EAS upload boundary | `.easignore` excludes `/ios` and `/android` | implemented; legacy dirs remain committed |
| Routing validator | `scripts/validate-expo-routing.mjs` | implemented and passed |
| Foundation validator | `scripts/validate-expo-foundation.mjs` | updated for 0.86.3 and Phase 1B.2 ownership; passed |

## Canonical route coverage established in Phase 1B.2

### Public/indexable and utility path structure

The new Expo route tree contains explicit placeholders for the current static public/auth paths:

`/`, `/features`, `/pricing`, `/about`, `/methodology`, `/contact`, `/support`, `/articles`, `/roadmap`, `/careers`, `/terms`, `/privacy`, `/cookies`, `/faq`, `/troubleshooting`, `/status`, `/delete-account`, `/login`.

A dynamic `src/app/(public)/articles/[slug].tsx` establishes the `/articles/:slug` route shape for the 16 currently registered article slugs. Static parameter generation, crawler HTML, metadata, sitemap, and PWA behavior remain Phase 1B.3.

### Onboarding

`/onboarding` exists under the dedicated `(onboarding)` route group. No onboarding feature code is migrated.

### Protected application paths

The new Expo route tree contains placeholders for the 11 current protected route-manifest paths:

`/today`, `/history`, `/quick-log`, `/insights`, `/profile`, `/premium`, `/notifications`, `/projection-simulator`, `/meals`, `/admin`, `/wiki`.

It also reserves the currently authenticated-context URLs `/feedback` and `/install-app`, which are verified in the legacy More-context map but are not SEO/public manifest routes.

`/more` is deliberately **not** created as a canonical Expo route. Current code verifies More as a logical navigation destination/overlay rather than a canonical route returned by the active route resolver. The existing Vercel `/more` noindex header remains legacy/reference configuration to reassess during Phase 1B.3.

## What Phase 1B.2 deliberately does not do

- no current product screen is rendered by the Expo route tree.
- no authentication/session gate is moved to Expo Router.
- no startup/onboarding resolution is migrated.
- no top navigation, bottom navigation, More overlay, or product navigation chrome is migrated.
- no public content or SEO metadata is migrated.
- no static Expo web export/PWA/service-worker behavior is implemented.
- no Firebase SDK adapter is added.
- no Brain/domain/state runtime is migrated.
- no Paddle, RevenueCat RN, AdSense, AdMob, analytics, consent, camera, scanner, notifications, or haptics implementation is added.
- no Expo Prebuild, EAS project/build, Xcode build, or Android build is claimed.
- no Vercel or Firebase deployment is performed.

## Migration phase checklist

- [x] Phase 1A — migration control baseline documentation/inventory created
- [ ] Phase 1A Gate 1 visual/native-environment evidence fully closed
- [x] Phase 1B.1 — Expo universal foundation code/config created
- [x] Phase 1B.1 — dependency/lockfile blocker closed with StackBlitz-generated package state
- [x] Phase 1B.2 — standard Expo Router tree and platform shells implemented
- [ ] Phase 1B.2 — dependency-backed post-edit Expo Doctor/typecheck/legacy regression rerun complete
- [ ] Phase 1B.3 — web/PWA/SEO foundation
- [ ] Phase 1B.4 — platform service adapters
- [ ] Phase 1B.5 — Brain/domain/runtime compatibility
- [ ] Phase 1B.6 — foundation integration gate
- [ ] Phase 1C+ — feature-by-feature migration
- [ ] Phase 1 full web/PWA parity/cutover
- [ ] Phase 2 — native mobile completion and polish

## Validation record — Phase 1B.2

### Passed in this implementation environment

- `node scripts/validate-expo-foundation.mjs`
- `node scripts/validate-expo-routing.mjs`
- syntax-only TypeScript parse check over `src/app/**` + `src/navigation/**` using the globally available TypeScript compiler with `--noCheck` — passed
- `npm run repo:hygiene:validate`
- `npm run deployment:validate`
- `npm run release:workflow:validate`
- `npm run production:readiness:validate`
- `npm run baseline:validate`
- `npm run capacitor:validate`
- `npm run native:validate`
- `npm run domain:validate`
- `npm run content:validate` — 16 articles / 29 indexable public routes
- `npm run ads:validate`
- `npm run ads:release:validate`
- `npm run observability:validate`
- `npm run pwa:runtime`
- `npm run pwa:screen-access`
- `npm run install:validate`
- `npm run overlay:validate` — 103 checks
- `npm run release:plan -- --stdin` over the 129 Phase 1B.2 path changes — legacy classifier reported frontend deploy + Capacitor sync + dependency install; this is recorded as a migration-era false positive for deploy/sync because the planner has not yet been made Expo-aware and this checkpoint does not authorize production deployment or Capacitor synchronization

The routing validator verifies:

- standard `src/app` ownership and removal of `src/expo-foundation`.
- required public/auth/onboarding/protected group layouts.
- exact static route coverage against the current legacy SEO/protected manifest.
- the dynamic `/articles/[slug]` route shape.
- no invented `/more` route.
- no feature/Brain/domain/store/Firebase/legacy imports inside the new route tree.
- web/native platform-shell files and native safe-area ownership.

### Dependency-backed validation still to rerun after this edit

A clean `npm ci --ignore-scripts --registry=https://registry.npmjs.org` was attempted in this AI environment but exceeded the 120-second execution window before dependencies became available. `npm run expo:typecheck` was then attempted and could not load Expo/React Native TypeScript bases or modules because this workspace still had no `node_modules`; its resulting missing-module/JSX-base errors are therefore recorded as an environment/dependency failure, not as a source-code typecheck result.

Still required in a dependency-capable workspace:

- `npm ci`
- `npm run expo:typecheck`
- `npm run expo:config`
- `npm run expo:deps:check`
- `npm run expo:doctor`
- current Vite `npm run lint`, `npm run test`, and `npm run build`; the repository-level route/SEO/PWA static validators listed above already pass after the namespace move
- Functions tests are not changed by this checkpoint but remain part of the strongest full-release validation when run

These checks are not reported as passed until they actually run against this Phase 1B.2 repository.

### Native validation deferred

- clean CNG generation in an isolated/native-capable workspace
- Xcode compile / iOS Simulator / physical iPhone
- Android Gradle compile / Android Emulator / physical Android
- EAS Build / Submit / Update

## Known blockers / warnings

1. **Git recovery proof:** uploaded ZIPs have no `.git`; immutable pre-migration tag/legacy branch/migration branch must be verified in the GitHub-backed workspace.
2. **Expo Doctor rerun:** the Metro loader defect is fixed, but the updated checkpoint has not yet received a full online Doctor rerun.
3. **Mixed legacy native folders:** committed Capacitor `ios/` and `android/` remain intentionally present. `.easignore` protects future EAS/CNG uploads; do not run `expo prebuild` over the repo folders in place.
4. **Visual baseline evidence:** representative screenshots remain deferred and become mandatory before presentation-feature migration.
5. **Brain golden execution evidence:** existing scenarios remain preserved and must be executed before Phase 1B.5 acceptance.

## Last completed migration checkpoint

**Phase 1B.1 — Expo universal foundation**, with its dependency/lockfile blocker now closed by the supplied StackBlitz package state.

## Current candidate checkpoint

**Phase 1B.2 — universal routing and platform shells only.**

## Next authorized migration checkpoint after Phase 1B.2 approval

**Phase 1B.3 — web/PWA/SEO foundation only.**

Do not begin Phase 1B.3 from an older repository. Use the approved complete Phase 1B.2 ZIP and preserve the `src/app` / `src/legacy-app` ownership split until later cutover work explicitly retires the legacy runtime.
