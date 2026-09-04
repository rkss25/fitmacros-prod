# fitmacros React Native migration status

Last updated: 2026-09-03

## Current migration phase

**Phase 1B.4 — platform service adapters only**

Status: **implemented as the current checkpoint candidate. Source/static adapter guardrails pass. Dependency-backed Expo typecheck/Doctor/build evidence and the earlier Phase 1B.3 static export remain deferred in this execution environment.**

Phase 1B.4 establishes typed provider boundaries for auth, Firebase data repositories, billing, analytics, ads, consent, camera, local storage, links, haptics, and notifications without migrating product features or replacing the live React/Vite/Capacitor providers.

## Source-of-truth checkpoint

- Full repository input: `fitmacros_react_native_migration_phase1b3_web_pwa_seo_foundation_full_repo_2026-09-03.zip`
- Input repository SHA-256: `78c761d415f60af214313f86fd58cf66cdbf42256d7ba4adc41708980b6933f9`
- The repository retains the user-supplied StackBlitz `package.json` / `package-lock.json` state in which Expo corrected React Native to `0.86.3`.
- Phase 1B.4 adds source contracts/adapters and package scripts only; it adds no dependency, so `package-lock.json` remains unchanged.
- Uploaded archives contain no `.git` metadata, so Git branch/tag operations cannot be truthfully performed or verified here.

The actual GitHub-backed workspace must continue to preserve the immutable pre-migration recovery point and migration branch required by `CHECKPOINTS.md`.

## Current production/reference architecture

**React + Vite + Capacitor remains the live production/reference architecture.**

- `src/main.jsx` still boots `src/legacy-app/App.jsx`.
- `src/legacy-app/**`, `src/components/**`, `src/features/**`, `src/stores/**`, `src/lib/**`, `src/core/engine/**`, and `src/domain/**` remain the current product implementation.
- `vite.config.js`, `index.html`, `vercel.json`, current SEO/prerender scripts, and the current Vite `npm run build` remain the production web/PWA path.
- `capacitor.config.json`, committed `ios/**`, and committed `android/**` remain the live/reference native projects.
- Firebase, Functions, Firestore rules/indexes, Storage rules, Brain/domain, Paddle, RevenueCat Capacitor, ads runtime, consent, and analytics implementations are unchanged.

No Vercel production deployment, Firebase deployment, EAS build, Expo Prebuild, or native application cutover is part of Phase 1B.4.

## Phase 1B.1–1B.3 carry-forward state

The user explicitly authorized Phase 1B.4 from the delivered Phase 1B.3 checkpoint. Earlier environment-limited validation remains recorded rather than retroactively claimed:

- the StackBlitz dependency install and `expo install --check` produced the authoritative SDK-compatible root lockfile with React Native `0.86.3`.
- Phase 1B.2 fixed the Metro ESM/CommonJS loader problem by using `metro.config.cjs`.
- `.easignore` protects the committed Capacitor `ios/` and `android/` folders from future EAS/CNG upload ownership.
- a fresh post-1B.2 online `expo-doctor`, full Expo typecheck, legacy lint/test/build, and native compilation were not completed in this AI environment.

Those deferred checks stay open until they run against a dependency-capable/native-capable copy of the current approved repository.

## Phase 1B.3 web/PWA/SEO foundation now present

| Area | Universal implementation | Status |
| --- | --- | --- |
| Expo web output | `app.config.ts` sets Metro + `web.output = 'static'` | implemented |
| Root web HTML | `src/app/+html.tsx` | manifest, theme/mobile metadata, favicon/touch icon, Inter preconnect/font, static AdSense account verification; no route-global canonical |
| Route SEO bridge | `src/web/seo/RouteSeo.web.tsx` | uses Expo Router `Head` and the verified legacy SEO contract instead of duplicating metadata |
| Native SEO boundary | `src/web/seo/RouteSeo.native.tsx` | deliberate no-op; browser head code does not enter native runtime |
| Article static generation | `src/app/(public)/articles/[slug].tsx` + `src/web/seo/articleStaticParams.ts` | all known article slugs derive from the current article registry through `generateStaticParams` |
| PWA web bootstrap | `src/web/pwa/WebPlatformBootstrap.web.tsx` | mounts existing fitmacros service-worker registration only on web |
| Native PWA boundary | `src/web/pwa/WebPlatformBootstrap.native.tsx` | no-op |
| Service worker build assets | `public/sw.js` | preserves Vite `/assets/` behavior and adds Expo `/_expo/static/` handling |
| Service worker registration | `src/lib/pwa/registerServiceWorker.js` | retains legacy behavior, supports Vite + Expo production detection, and registers even when hydration occurs after `window.load` |
| Static root assets | existing `public/` | manifest, service worker, offline page, robots, sitemap, ads.txt, icons/brand assets stay at stable root URLs and are expected to copy into Expo `dist/` |
| Expo web build command | `npm run expo:web:build` | content/SEO generation → source guard → `expo export --platform web` → service-worker build stamp → export validation |
| Expo web validator | `scripts/validate-expo-web-foundation.mjs` | validates source contract and, when `dist/` exists, static route HTML/root assets/metadata/noindex/article outputs |
| Vercel candidate | `vercel.expo-preview.json` | production-like migration preview config: `npm run expo:web:build`, `dist`, clean URLs, current headers/CSP, Firebase auth rewrite, no Vite SPA/prerender rewrites |
| Production Vercel config | `vercel.json` | intentionally unchanged and still owned by the live Vite deployment |

## SEO behavior established by the foundation

The Expo route placeholders now emit web metadata from the same current route contract used by the legacy application:

- indexable public routes retain their current title, description, canonical URL, and `index, follow` intent.
- utility routes retain their current noindex intent and canonical URL where the current contract defines one.
- protected routes emit `noindex, nofollow, noarchive` and no canonical URL.
- unknown/reserved migration routes such as `/onboarding`, `/feedback`, and `/install-app` use the fallback noindex metadata in generated HTML; the Expo Vercel candidate also applies noindex response headers to those paths.
- the 16 current article slugs are the static-parameter source for Expo article HTML generation.

Structured-data/content parity is **not** claimed in Phase 1B.3 because the real public screen/content migration has not begun. The current Vite prerender remains the production/reference source for meaningful public HTML and JSON-LD until the relevant feature migration checkpoints.

## PWA behavior established by the foundation

- the existing manifest, offline page, icons, `ads.txt`, robots, sitemap, and service worker remain the authoritative web root assets.
- the service worker retains existing network-only treatment for Firebase/Auth/Functions, Paddle, ads, analytics, and Sentry-related endpoints.
- Expo/Metro `/_expo/static/` build assets are now recognized by the cache safety logic while legacy Vite `/assets/` remains supported during the dual-runtime window.
- the Expo web root mounts service-worker registration through a `.web.tsx` boundary; native does not import/register browser PWA behavior.
- current install/update/offline/recovery product UI is not migrated yet; only the web runtime foundation needed to preserve that contract is established.

## Vercel migration safety

`vercel.json` is still the production Vite configuration and is not changed by Phase 1B.3.

`vercel.expo-preview.json` exists only as the Expo migration candidate configuration. It deliberately:

- builds with `npm run expo:web:build`.
- publishes `dist`.
- enables clean URLs for Expo static `.html` output.
- preserves the current header/CSP set.
- preserves the Firebase `/__/auth/*` reverse proxy.
- omits Vite-specific public-page rewrites and the SPA catch-all because Expo static output is route HTML, not the legacy Vite SPA/prerender arrangement.

It must not replace production `vercel.json` until a later explicitly approved production cutover checkpoint.

## Phase 1B.4 platform service adapters now present

| Concern | Shared boundary | Web provider | Native provider state |
| --- | --- | --- | --- |
| Adapter metadata | `src/platform/serviceAdapter.ts` | common immutable status/implementation envelope | same contract |
| Auth | `src/platform/auth/**` | delegates to current Firebase JS Auth owner | React Native Firebase Auth reserved; pending, no Capacitor fallback |
| Firebase repositories/data | `src/data/contracts/firebaseDataService.ts`, `src/data/firebase/**` | delegates to existing profile/onboarding/daily-log/target/template/billing/Brain-memory/weight/image/etc. repositories | React Native Firebase reserved; repository implementation pending |
| Billing | `src/platform/billing/**` | Paddle + current billing runtime | RevenueCat React Native reserved; current Capacitor RevenueCat implementation excluded |
| Analytics | `src/platform/analytics/**` | current GA4/observability analytics owner | native analytics provider pending; browser GA runtime excluded |
| Ads | `src/platform/ads/**` | current AdSense policy/provider owner | AdMob reserved; pending and not installed |
| Consent | `src/platform/consent/**` | current web consent runtime/storage | native consent/storage model pending; browser cookie/localStorage mechanics not copied |
| Camera | `src/platform/camera/**` | current browser media/ZXing camera owner | Expo Camera reserved; pending and not installed |
| Key/value storage | `src/platform/storage/**` | safe async wrapper over browser localStorage | AsyncStorage/SecureStore reserved; pending and not installed |
| Links | `src/platform/links/**` | browser URL boundary | active adapter using already-installed `expo-linking` |
| Haptics | `src/platform/haptics/**` | intentional no-op | Expo Haptics reserved; pending and not installed |
| Notifications | `src/platform/notifications/**` | browser capability/status boundary only | Expo Notifications reserved; pending and not installed |

The adapters are **not wired into `src/app/**`, product features, Zustand stores, Brain/domain consumers, or legacy production startup** in this checkpoint. That non-use is intentional: Phase 1B.4 creates architectural seams without changing product behavior.

Native adapters must not import the current Capacitor auth/billing/link/keyboard implementations or browser-only Firebase/Paddle/AdSense/ZXing/GA4 code. Where a native provider is not yet authorized/installed, the adapter reports `pending` with `implementation: null` instead of pretending parity.

## What Phase 1B.3 deliberately does not do

- no public product screen/content is migrated from React/Vite to React Native Web.
- no authenticated product feature is migrated.
- no auth/session/onboarding startup logic is migrated.
- no top nav, bottom nav, More overlay, or product shell chrome is migrated.
- no Firebase JS/RNFirebase service adapter is added.
- no Brain/domain/state runtime is migrated.
- no Paddle, RevenueCat RN, AdSense runtime, AdMob, analytics, consent, Turnstile, camera, scanner, notifications, or haptics provider migration is performed.
- no structured-data/JSON-LD parity is claimed for Expo placeholder pages.
- no production Vercel configuration or domain cutover is performed.
- no Expo Prebuild/EAS/native compile is performed.

## Migration phase checklist

- [x] Phase 1A — migration control baseline documentation/inventory created
- [ ] Phase 1A Gate 1 visual/native-environment evidence fully closed
- [x] Phase 1B.1 — Expo universal foundation code/config created
- [x] Phase 1B.1 — dependency/lockfile blocker closed with StackBlitz-generated package state
- [x] Phase 1B.2 — standard Expo Router tree and platform shells implemented
- [ ] Phase 1B.2 — all dependency-backed/native deferred validation evidence closed
- [x] Phase 1B.3 — web/PWA/SEO source foundation implemented
- [ ] Phase 1B.3 — dependency-backed Expo static export + export validator completed
- [x] Phase 1B.4 — platform service adapters source boundary implemented
- [ ] Phase 1B.4 — dependency-backed typecheck/Doctor validation closed
- [ ] Phase 1B.5 — Brain/domain/runtime compatibility
- [ ] Phase 1B.6 — foundation integration gate
- [ ] Phase 1C+ — feature-by-feature migration
- [ ] Phase 1 full web/PWA parity/cutover
- [ ] Phase 2 — native mobile completion and polish

## Validation record — Phase 1B.3

### Passed in this implementation environment

- `node scripts/validate-expo-foundation.mjs`
- `node scripts/validate-expo-routing.mjs`
- `node scripts/validate-expo-web-foundation.mjs --source-only`
- syntax-only TypeScript parse over the touched Expo web/route files using global TypeScript `5.8.3` with `--noCheck`
- `node --check scripts/validate-expo-web-foundation.mjs`
- `node --check src/lib/pwa/registerServiceWorker.js`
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
- `npm run release:plan -- <30 actual changed files>` — the still-legacy classifier recommends Vercel deploy, Capacitor sync, and dependency install because it sees `src/**`/`public/**`/`package.json`; those deployment/sync recommendations are intentionally **not authoritative** for this migration-only checkpoint. No production Vercel deploy or Capacitor sync is authorized.

### Dependency installation / export limitation

A root dependency install was attempted twice in this environment:

- online `npm ci --ignore-scripts --registry=https://registry.npmjs.org` exceeded the 240-second execution window.
- online production-only `npm ci --omit=dev --ignore-scripts --no-audit --no-fund --registry=https://registry.npmjs.org` exceeded the 300-second execution window.
- deterministic offline `npm ci --offline --ignore-scripts --no-audit --no-fund` failed because the cache does not contain `@expo/cli`.

Because a trustworthy `node_modules` tree could not be created here, the following are deferred rather than claimed:

- `npm run expo:web:build`
- generated `dist/` validation through `npm run expo:web:validate`
- `npm run expo:typecheck`
- `npm run expo:config`
- `npm run expo:deps:check`
- `npm run expo:doctor`
- current Vite `npm run lint`, `npm run test`, and `npm run build`
- full `npm run release:validate`

The static-export gate is therefore still open. A dependency-capable StackBlitz/local environment should run `npm ci` followed by `npm run expo:web:build`; the build command itself runs the Phase 1B.3 export validator.

### Native validation deferred

- clean CNG generation in an isolated/native-capable workspace
- Xcode compile / iOS Simulator / physical iPhone
- Android Gradle compile / Android Emulator / physical Android
- EAS Build / Submit / Update

## Known blockers / warnings

1. **Expo static export evidence:** source implementation is present, but generated Expo `dist/` has not been produced in this AI environment due dependency-install limitations.
2. **Expo Doctor rerun:** the earlier Metro defect is fixed, but a current online Doctor run remains unverified.
3. **Git recovery proof:** uploaded ZIPs have no `.git`; immutable pre-migration tag/legacy branch/migration branch must be verified in the GitHub-backed workspace.
4. **Mixed legacy native folders:** committed Capacitor `ios/` and `android/` remain intentionally present. `.easignore` protects future EAS/CNG uploads; do not run `expo prebuild` over the repo folders in place.
5. **Visual baseline evidence:** representative screenshots remain deferred and become mandatory before presentation-feature migration.
6. **Brain golden execution evidence:** existing scenarios remain preserved and must be executed before Phase 1B.5 acceptance.

## Last approved migration checkpoint

**Phase 1B.3 — web/PWA/SEO foundation only.**

The user's Phase 1B.4 instruction authorizes continuation from the delivered Phase 1B.3 full-repository checkpoint. Its source implementation is therefore the active approved migration baseline, while its dependency-backed static-export evidence remains an open validation item rather than a reason to restart from an older checkpoint.

## Current candidate checkpoint

**Phase 1B.4 — platform service adapters only.**

## Next authorized migration checkpoint after Phase 1B.4 approval

**Phase 1B.5 — Brain/domain/runtime compatibility only.**

Do not begin Phase 1B.5 from an older repository. Use the approved complete Phase 1B.4 ZIP and preserve the current React/Vite/Capacitor production/reference runtime until explicit cutover.


## Validation record — Phase 1B.4

### Passed in this implementation environment

- `node scripts/validate-platform-service-adapters.mjs` — passed; verifies all required `.web.ts`/`.native.ts` pairs, shared contracts, web delegation owners, native-provider reservations, no browser/Capacitor leakage into native adapters, no deferred native-provider dependency installation, and no premature feature/store/Brain consumption.
- `node scripts/validate-expo-foundation.mjs` — passed.
- `node scripts/validate-expo-routing.mjs` — passed.
- `node scripts/validate-expo-web-foundation.mjs --source-only` — passed.
- repository/static validators listed in `VALIDATION-MATRIX.md` were rerun for this checkpoint.
- `npm run release:plan -- <52 actual changed files>` reported no Firebase deployment, but the still-legacy classifier recommends Vercel deployment, Capacitor sync, and dependency installation because it classifies any `src/**` and `package.json` change as runtime-impacting. Those recommendations are not authoritative for this adapter-only migration checkpoint: no production Vercel deployment or Capacitor sync is authorized, and Phase 1B.4 changes no dependency versions.

### Dependency/native evidence still deferred

- Phase 1B.4 adds no dependency and leaves the synchronized `package-lock.json` unchanged.
- a clean online `npm ci --ignore-scripts --no-audit --no-fund --registry=https://registry.npmjs.org` was attempted for this checkpoint and exceeded the 180-second execution window; no generated `node_modules` tree was retained in the repository handoff.
- a clean dependency-backed `npm run expo:typecheck`, `npm run expo:doctor`, `npm run expo:web:build`, Vite lint/tests/build, and full release validation must still be run in a dependency-capable environment before those checks are claimed.
- React Native Firebase, RevenueCat React Native, Expo Camera, AsyncStorage/SecureStore, Expo Haptics, Expo Notifications, and AdMob are intentionally **not installed** by this checkpoint.
- no Xcode/Android/EAS/device validation was performed or claimed.
