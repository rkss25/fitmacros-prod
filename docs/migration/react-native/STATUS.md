# fitmacros React Native migration status

Last updated: 2026-09-03

## Current migration phase

**Phase 1A — Migration control baseline**

Status: **repository control/documentation scope complete; final Phase 1A gate has deferred environment evidence.**

No Expo, React Native, React Native Web, Expo Router, TypeScript migration scaffold, EAS configuration, feature migration, route migration, or production cutover has been implemented.

## Source-of-truth checkpoint

- Input repository: `fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip`
- Input SHA-256: `7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a`
- Uploaded archive contains no `.git` metadata. Git branch/tag operations cannot be truthfully performed or verified from this archive alone.
- Ongoing source of truth after approval: the complete Phase 1A repository ZIP delivered from this session.

When this checkpoint is imported into the GitHub-backed workspace, preserve or create the immutable pre-migration Git recovery point required by `CHECKPOINTS.md` before any Phase 1B.1 implementation is merged.

Verified current-state contracts are frozen in `BASELINE-INVENTORY.md`; migration parity is tracked in `PARITY-MATRIX.md`.

## Current architecture

**Production/reference architecture remains React + Vite + Capacitor.**

Verified from current code/config:

- React/React DOM application bootstrapped from `src/main.jsx` and current app shell/router code under `src/app/`.
- Vite build/config remains active through `vite.config.js` and package scripts.
- Capacitor 8.4.1 remains active through `capacitor.config.json`, `ios/`, and `android/`.
- Firebase JS SDK remains the client data/auth backend implementation.
- Firebase Functions remain a separate Node 22 project under `functions/`.
- Web/PWA deployment contract remains Vercel + current prerender/service-worker/public-asset pipeline.

## Target architecture

Approved long-term target:

- Expo
- React Native
- TypeScript for new application/platform/UI code
- Expo Router
- React Native Web
- Web/PWA on Vercel
- iOS/Android native React Native rendering
- EAS for native build/distribution
- one primary universal repository

## Verified dependency baseline

Exact current resolutions from `package-lock.json`:

- React 19.2.7
- React DOM 19.2.7
- Vite 6.4.3
- Zustand 5.0.14
- Firebase 12.13.0
- Recharts 3.9.2
- Capacitor core/iOS/Android 8.4.1
- Capacitor Firebase Authentication 8.3.0
- Capacitor Keyboard 8.0.5
- RevenueCat Capacitor 13.2.2
- ZXing browser 0.1.5
- Node 22 contract; npm 10.9.2

The approved PDF records slightly older patch versions for some packages. The latest repository lockfile is authoritative for the current baseline.

## Current production deployment status

Repository inspection confirms the production architecture/configuration remains Vercel + Vite/React/PWA with current Firebase/Capacitor assets intact.

This Phase 1A session did **not**:

- deploy Vercel
- deploy Firebase
- run EAS
- build iOS
- build Android
- change production domain behavior

External console/deployment state was not independently re-queried in this session and is not re-certified by this document.

## Migration phase checklist

| Phase | Status | Notes |
| --- | --- | --- |
| Phase 1A — migration control baseline | **Control baseline delivered; gate evidence deferred** | Repository control/inventory is established; clean dependency-backed baseline, Git recovery-point proof, visual references, and executable Brain golden evidence remain deferred. |
| Phase 1B.1 — Expo universal foundation | Not started | **Next authorized migration checkpoint only.** |
| Phase 1B.2 — universal routing and platform shells | Not started | Must wait for approved 1B.1 checkpoint. |
| Phase 1B.3 — web/PWA/SEO foundation | Not started | Must wait for approved 1B.2 checkpoint. |
| Phase 1B.4 — platform service adapters | Not started | Must wait for approved 1B.3 checkpoint. |
| Phase 1B.5 — Brain/domain/runtime compatibility | Not started | Must wait for approved 1B.4 checkpoint. |
| Phase 1B.6 — foundation integration gate | Not started | Must wait for approved 1B.5 checkpoint. |
| Phase 1C+ — feature-by-feature migration | Not started | No feature conversion authorized yet. |
| Phase 2 — native mobile completion and polish | Not started | Store/native polish deferred until universal architecture is active. |

## Platform migration status

| Area | Current migration status |
| --- | --- |
| Firebase | Preserved legacy/current implementation. No migration changes in Phase 1A. |
| Web | React/Vite production/reference remains active. No Expo/RNW code exists yet. |
| PWA | Existing manifest/service worker/install/update runtime preserved. No migration changes. |
| iOS | Existing Capacitor project preserved. No Expo/CNG/EAS migration started. |
| Android | Existing Capacitor project preserved. No Expo/CNG/EAS migration started. |
| Billing | Paddle web + RevenueCat Capacitor/native separation preserved. No migration changes. |
| Analytics | Existing consent-gated GA/observability implementation preserved. |
| Ads | Existing AdSense web program preserved; live ads remain controlled by existing config. No AdMob implementation added. |
| Brain/domain | Canonical engine/domain unchanged. Existing 31-scenario regression suite preserved. |

## Phase 1A baseline verification

### Completed static/repository validators

The following current repository commands ran successfully in this environment:

- `npm run repo:hygiene:validate`
- `npm run deployment:validate`
- `npm run release:workflow:validate`
- `npm run production:readiness:validate`
- `npm run baseline:validate`
- `npm run capacitor:validate`
- `npm run native:validate`
- `npm run domain:validate`
- `npm run content:validate` — 16 articles across 29 indexable public routes
- `npm run ads:validate`
- `npm run ads:release:validate` — current live-ads-disabled configuration accepted
- `npm run observability:validate`
- `npm run pwa:runtime`
- `npm run pwa:screen-access`
- `npm run install:validate`
- `npm run overlay:validate` — 103 checks

### Validation that could not complete in this environment

A clean dependency install was attempted before dependency-based checks.

- Online `npm ci` did not complete within the sandbox execution window.
- Offline root `npm ci` failed because `zustand-5.0.14.tgz` was not cached.
- Offline Functions `npm ci` failed because `yallist-4.0.0.tgz` was not cached.

Because a trustworthy clean dependency tree could not be established here, the following dependency-based checks are **deferred, not claimed**:

- `npm run lint`
- `npm run lint:typography`
- `npm run lint:typography:contrast`
- `npm run test`
- `npm --prefix functions test`
- `npm run build`
- `npm run test:rules`
- `npm run pwa:validate` as a full composed gate when it depends on build/install state
- `npm run native:release:validate` as a full composed gate when dependency-backed subchecks are required
- `npm run release:validate`

`npm run performance:validate` was attempted and correctly stopped because `dist/assets` was absent; it requires `npm run build` first.

No dependency, package manifest, lockfile, or runtime code was changed by Phase 1A.

## Deferred native validation

Not run and not claimed:

- Xcode build
- iOS Simulator
- physical iPhone
- Android Studio/Gradle build
- Android Emulator
- physical Android
- EAS Build
- EAS Update
- App Store/TestFlight behavior
- Play behavior
- native keyboard/gesture/haptics/camera/RevenueCat device behavior

## Known blockers / operational prerequisites

1. The uploaded ZIP contains no `.git` directory, so immutable Git tag/branch proof must be established in the actual GitHub-backed workspace rather than fabricated in this archive.
2. Full dependency-based validation must be rerun from a clean successful `npm ci` environment before Phase 1B.1 code is accepted.
3. Representative current-product visual reference screenshots were not captured because the app could not be cleanly installed/built in this sandbox; capture them before presentation-route migration begins.
4. The existing 31 Brain scenario fixtures were inventoried, but executable golden outputs were not regenerated because the test dependencies could not be installed; establish/record that executable evidence before Brain/runtime migration.
5. Expo/RN package versions must be checked against current stable official compatibility at Phase 1B.1 implementation time; Phase 1A intentionally installs nothing.

## Current checkpoint disposition

**Phase 1A control-baseline candidate delivered.** Repository-contained governance/inventory work is complete, but Gate 1A must not be treated as fully closed until the deferred baseline evidence below is completed in a capable environment.

## Next authorized migration checkpoint

**Phase 1B.1 — Expo universal foundation only.**

Close the deferred Gate 1A evidence above before Phase 1B.1 implementation begins. Do not begin Phase 1B.2 or any feature migration in the same implementation checkpoint.
