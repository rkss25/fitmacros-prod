# fitmacros React Native migration status

Last updated: 2026-09-03

## Current migration phase

**Phase 1B.1 — Expo universal foundation only**

Status: **foundation implementation present; checkpoint acceptance is blocked by dependency/lockfile finalization in this network-restricted environment, then requires user approval.**

Phase 1B.1 introduces the universal application toolchain and an isolated placeholder runtime only. It does **not** migrate any existing product route, feature, Firebase contract, Brain calculation, billing flow, ads runtime, analytics behavior, PWA behavior, or production deployment.

## Source-of-truth checkpoint

- Input repository: `fitmacros_react_native_migration_phase1a_control_baseline_full_repo_2026-09-03.zip`
- Input SHA-256: `195420d5a036b6f11aaa4fb752d756b884f65105b1a79a840334e3ea509f5ceb`
- Previous approved checkpoint: Phase 1A migration-control baseline.
- Uploaded archive still contains no `.git` metadata, so Git branch/tag operations cannot be truthfully performed or verified here.
- Candidate ongoing source of truth after approval: the complete Phase 1B.1 repository ZIP delivered from this session.

The actual GitHub-backed workspace must still preserve/confirm the immutable pre-migration recovery point required by `CHECKPOINTS.md` before migration work is merged into its long-lived migration branch.

## Current production/reference architecture

**React + Vite + Capacitor remains the live production/reference architecture.**

Preserved owners include:

- `src/main.jsx`, `src/app/**`, `vite.config.js`, and `index.html` for the current React/Vite client.
- `capacitor.config.json`, `ios/**`, and `android/**` for the current Capacitor native projects.
- `public/sw.js`, `public/manifest.webmanifest`, current SEO/prerender code, and Vercel configuration for the production Web/PWA contract.
- `src/lib/firebase/**`, `firestore.rules`, `firebase.indexes.json`, `storage.rules`, and `functions/**` for the existing Firebase contract.
- `src/core/engine/**` and `src/domain/**` for the canonical Brain/domain behavior.

No production cutover or deployment is part of Phase 1B.1.

## Phase 1B.1 foundation now present

| Foundation area | Verified implementation | Status |
| --- | --- | --- |
| Expo SDK | Root dependency on Expo SDK 57 line | implemented in package manifest; lockfile finalization blocked by environment |
| React Native | React Native 0.86.2 + React 19.2.3 compatibility baseline | implemented in package manifest |
| React Native Web | `react-native-web` 0.21 line + React DOM 19.2.3 | implemented in package manifest |
| Expo Router | `expo-router` 57 line, `package.json#main = expo-router/entry` | implemented |
| Metro | root `metro.config.js` extending Expo Metro defaults | implemented |
| TypeScript | `tsconfig.json` extends `expo/tsconfig.base`; strict new TS with `allowJs`/no mass JS checking | implemented |
| Development client | `expo-dev-client` dependency/config plugin + `expo:start` command | implemented |
| Expo application config | `app.config.ts` preserves `fitmacros` + `app.fitmacros.app` iOS/Android identity | implemented |
| EAS profiles | `eas.json` development/preview/production placeholders | implemented; no EAS project/build executed |
| Expo Router placeholder | only `src/expo-foundation/_layout.tsx` + `index.tsx` | implemented; no product routes migrated |
| CNG safety | config-plugin model established; committed Capacitor `ios/`/`android/` deliberately not prebuilt/overwritten | implemented as a guardrail; clean CNG proof deferred |
| Foundation guard | `scripts/validate-expo-foundation.mjs` | implemented |
| Generated artifact hygiene | `.expo/` and Metro cache ignored/excluded from source handoffs | implemented |

### Temporary Expo Router root

Expo Router normally expects `src/app`, but the live Vite implementation already owns that directory. Phase 1B.1 therefore uses the explicit temporary router root `src/expo-foundation/` to avoid renaming or altering live product routing. This is a migration-only exception and **must not become permanent**. Phase 1B.2 owns the final universal routing/shell transition.

## Migration phase checklist

- [x] Phase 1A — migration control baseline documentation/inventory created
- [ ] Phase 1A Gate 1 evidence fully closed in a capable clean-install/visual-reference environment
- [x] Phase 1B.1 — Expo universal foundation code/config created
- [ ] Phase 1B.1 — full checkpoint validation/approval complete
- [ ] Phase 1B.2 — universal routing and platform shells
- [ ] Phase 1B.3 — web/PWA/SEO foundation
- [ ] Phase 1B.4 — platform service adapters
- [ ] Phase 1B.5 — Brain/domain/runtime compatibility
- [ ] Phase 1B.6 — foundation integration gate
- [ ] Phase 1C+ — feature-by-feature migration
- [ ] Phase 1 full web/PWA parity/cutover
- [ ] Phase 2 — native mobile completion and polish

## Platform migration status

| Platform / system | Current status |
| --- | --- |
| Production Web | unchanged React/Vite production reference; no cutover |
| Expo Web/RNW | minimal non-product foundation exists; production static/PWA/SEO work belongs to 1B.3 |
| PWA | unchanged legacy production implementation; no Expo PWA migration yet |
| iOS | current Capacitor project preserved; Expo identity/dev-client config exists but no clean CNG/Xcode build claimed |
| Android | current Capacitor project preserved; Expo identity/dev-client config exists but no clean CNG/Gradle build claimed |
| Firebase | unchanged; no client adapter migration and no Firebase deployment |
| Brain/domain | unchanged canonical JavaScript implementation; no runtime migration |
| Billing | unchanged Paddle web + RevenueCat Capacitor/reference implementation; RN billing adapter not started |
| Analytics/ads/consent | unchanged; platform adapters not started |

## Validation record — Phase 1B.1

### Environment/source checks completed

- Node runtime inspected: `v22.16.0`, satisfying Expo SDK 57 minimum Node 22.13.x.
- npm runtime inspected: `10.9.2`, matching the repository package-manager pin.
- Current official Expo SDK 57 compatibility was rechecked at implementation time: React Native 0.86, React 19.2.3, React Native Web 0.21.0, minimum Node 22.13.x.
- Final `node scripts/validate-expo-foundation.mjs` reaches the new lockfile guard and fails on the unsynchronized Phase 1A lockfile; no other foundation-source failure is reported before that blocker.
- `node scripts/check-generated-artifacts.mjs` passed before dependency-backed validation.

### Dependency-install / lockfile status

The dependency rule requires package-file changes and `package-lock.json` to be finalized in the same pass through the public npm registry. That could not be completed in this execution environment:

- a clean root `npm ci` retry failed before the Phase 1B.1 edit with npm's internal `Exit handler never called!` error.
- after adding the Expo manifest dependencies, `npm install --package-lock-only --registry=https://registry.npmjs.org` was retried with bounded fetch time and did not receive a registry response before timeout.
- direct network diagnosis showed the container cannot resolve/connect to `registry.npmjs.org`.
- an offline dependency attempt stopped with `ENOTCACHED` because Expo packages are not present in the local npm cache.

Therefore the committed `package-lock.json` is deliberately **not fabricated or partially hand-edited**. It remains the Phase 1A lockfile and is not yet synchronized with the new Phase 1B.1 `package.json`. `scripts/validate-expo-foundation.mjs` now treats that mismatch as a hard checkpoint failure. Phase 1B.1 must not be called accepted until a capable environment runs the required public-registry install, commits the resulting lockfile, and passes the Expo dependency/config checks.

### Repository/static validation completed

The following checks passed after the Phase 1B.1 source changes and with generated dependency folders removed:

- `node scripts/check-generated-artifacts.mjs`
- `npm run repo:hygiene:validate`
- `npm run deployment:validate`
- `npm run release:workflow:validate`
- `npm run production:readiness:validate`
- `npm run baseline:validate`
- `npm run capacitor:validate`
- `npm run native:validate`
- `npm run domain:validate`
- `npm run content:validate`
- `npm run ads:validate`
- `npm run ads:release:validate`
- `npm run observability:validate`
- `npm run pwa:runtime`
- `npm run pwa:screen-access`
- `npm run install:validate`
- `npm run overlay:validate`

The strict Phase 1B.1 foundation validator currently fails **only because the package lock is intentionally still unsynchronized** with the new Expo dependency manifest. Dependency-backed `expo config`, `expo install --check`, `expo-doctor`, lint, Vitest, and build validation are therefore not claimed.

The current legacy release planner classifies the new placeholder `src/` files as frontend/native-impacting and consequently suggests Vercel + Capacitor actions. That planner predates the universal migration split and is not an authorization to deploy this migration checkpoint. Phase 1B.1 remains explicitly non-production and must not be Vercel-deployed or Capacitor-synced merely because of that legacy classifier output.

### Deferred until a capable native environment

- clean Expo CNG generation isolated from the legacy Capacitor `ios/`/`android/` directories
- Xcode compile / iOS Simulator / physical iPhone
- Android Gradle compile / Android Emulator / physical Android
- EAS Build / Submit / Update

These remain deferred and must not be reported as passed.

## Known blockers / warnings

1. **Git recovery proof:** the archive has no `.git`; immutable pre-migration tag/legacy branch/migration branch must be verified in the GitHub-backed workspace.
2. **Dependency/lockfile blocker:** the public npm registry is unreachable from this environment, so `package-lock.json` is still the Phase 1A lock and Phase 1B.1 acceptance is blocked until a capable environment regenerates it and passes Expo dependency checks.
3. **CNG collision risk:** current `ios/` and `android/` are Capacitor production/reference projects. Running `expo prebuild` directly over them is prohibited during this checkpoint.
4. **Visual baseline evidence:** Phase 1A representative screenshots remain deferred; they become mandatory before presentation-route migration.
5. **Brain golden execution evidence:** the existing scenario/boundary suite remains preserved but must be run before 1B.5 Brain/runtime migration is accepted.

## Last completed migration checkpoint

**Phase 1A — migration control baseline**, with its documented environment-deferred Gate 1 evidence still open.

## Current candidate checkpoint

**Phase 1B.1 — Expo universal foundation only.**

No Phase 1B.2 work has been executed.

## Next authorized migration checkpoint after Phase 1B.1 approval

**Phase 1B.2 — universal routing and platform shells only.**

Do not begin 1B.2 from an older baseline. Use the approved full Phase 1B.1 repository ZIP and first resolve any acceptance blocker recorded in this status file.
