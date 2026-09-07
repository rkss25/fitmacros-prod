# fitmacros React Native migration status

Last updated: 2026-09-07

## Current controlling master-plan phase

**Phase 1D — Data, Firebase and environment abstraction: implementation candidate active. Phase 1C is accepted after the Workflow 1 formal gate passed 56/56 test files, 404/404 tests and TypeScript.**

Phase 1A is closed. Phase 1A item 4 remains explicitly waived by the user rather than reported as completed screenshot evidence.

Phase 1B is now **accepted**. All nine controlling Phase 1B requirements are satisfied in the repository. Phase 1B item 4 was completed under the explicit 2026-09-07 user-approved backup-recovery exception recorded in `evidence/phase1b/native-ownership-backup-exception.json`: the checksum-pinned full legacy baseline archive plus additional user-retained full legacy backups are accepted as sufficient recovery protection, and no additional Git tag/branch recovery work is required for this completed ownership transfer.

The root legacy Capacitor `ios/` and `android/` directories are no longer part of the migration repository. Expo Continuous Native Generation now owns generated native roots through `app.config.ts` and config/plugins; `/ios` and `/android` remain ignored/untracked. This does **not** authorize production native cutover or claim Xcode/Gradle/device/EAS validation.

## Phase 1A closure state

See `PHASE-1A-CLOSURE.md` for the seven-item ledger and evidence provenance.

- Immutable legacy archive: `fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip`
- Legacy archive SHA-256: `7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a`
- Verified route contract: 45 routes = 29 indexable public + 5 public utility/noindex + 11 protected/noindex
- Frozen Brain/domain scenario contracts: 31
- Canonical legacy Brain tree fingerprint: `8506c8ba73ea32447fecf33262412cd5c461b371b46f030ef2779789e4e1998f`
- Public/static visual references: 6 valid PNGs spanning 390, 430, 768 and 1440 widths
- Phase 1A item 4 runtime screenshots: explicitly waived by the user on 2026-09-05; the missing runtime set is not represented as passed

## Phase 1B nine-item acceptance

See `PHASE-1B-FOUNDATION.md` for the controlling ledger.

1. Expo SDK 57 + TypeScript + Expo Router — **accepted**.
2. Standard `src/app` Router root + Metro web bundler — **accepted**.
3. Static web output — **accepted**.
4. `expo-dev-client` + CNG with native-project ownership transfer — **accepted under the explicit backup-recovery exception**; root `ios/` and `android/` are absent, ignored and CNG-owned.
5. `app.config.ts` + `eas.json`, preserving production identity `app.fitmacros.app` — **accepted**.
6. Development/preview/production application variants — **accepted**.
7. Exact Node 22.23.1 + npm/lockfiles + Functions Node 22 compatibility — **accepted**.
8. Expo Doctor/dependency validation scripts — **accepted**.
9. Platform adapter directories + dependency-boundary guards — **accepted**.

The original plan's recovery intent is preserved by the checksum-pinned legacy archive and the user's confirmed additional backups. The user explicitly approved this backup-based recovery mechanism instead of further Git tag/branch work for Phase 1B item 4. No Git tag, recovery branch, or historical commit is falsely claimed as verified by this exception.

## Phase 1B closure validation

Current 2026-09-07 source/static checks passed after the native-root transfer:

- `npm run migration:phase1b:source:validate`
- `node scripts/validate-expo-foundation.mjs`
- `node scripts/validate-expo-routing.mjs`
- `node scripts/validate-expo-web-foundation.mjs --source-only`
- `node scripts/validate-platform-service-adapters.mjs`
- `node scripts/validate-brain-runtime-compatibility.mjs` — 31 canonical named scenarios verified
- `node scripts/validate-foundation-integration.mjs`
- `node scripts/validate-expo-public-assets.mjs` — 110 canonical food icons plus required root assets
- `npm run deployment:validate`
- `npm run release:workflow:validate`
- `npm run baseline:validate`

The current AI environment could not complete a clean `npm ci` within the execution window, so dependency-backed Expo commands were not rerun here. The repository therefore carries forward the accepted 2026-09-04 dependency-backed evidence for the unchanged dependency/config/product foundation: focused Brain/runtime 45/45, full Vitest 246/246 files / 1347/1347 tests, TypeScript, lint, Expo static export/web validation, isolated CNG/prebuild, legacy Vite build, and 29-route SEO validation. `app.config.ts`, `eas.json`, dependency versions, lockfile, Brain/domain formulas, web foundation, and platform adapters were not changed by the 2026-09-07 ownership-transfer checkpoint.

`npm run migration:phase1b:validate` now resolves to the comprehensive deterministic Phase 1B integration gate when dependencies are available. Expo Doctor remains a separate network-sensitive diagnostic; external service failures are not silently converted into source failures.


## Phase 1C acceptance — 2026-09-07

Phase 1C is **accepted**. The deployed Workflow 1 candidate passed `npm run migration:phase1c:validate` in StackBlitz:

- Phase 1C source validation — PASS;
- 31 canonical named Brain scenarios verified;
- focused Brain/domain/runtime/architecture suite — **56/56 test files, 404/404 tests passed**;
- `tsc --noEmit` — PASS with no errors.

Canonical Brain/domain ownership remains unchanged; no formula drift was approved or detected. See `PHASE-1C-BRAIN-DOMAIN.md` for the seven-item accepted ledger.

## Phase 1D implementation candidate — 2026-09-07

The current Phase 1D candidate advances the existing Phase 1B.4 groundwork into the controlling data/Firebase/environment phase without changing product behavior or backend contracts:

- provider-neutral auth and data repository/service contracts now cover profile, onboarding, daily logs/history, templates, targets, entitlements, Brain memory, weights, images, quotas, submissions, scanner, account lifecycle and admin APIs;
- shared Firestore path and Functions endpoint contracts are explicit under `src/data/contracts/**`;
- the web implementation delegates to the current Firebase JS repositories and existing HTTP API owners, preserving emulator/security/schema behavior;
- native auth/data adapters expose non-null browser-free compile shells, fail closed, and reserve React Native Firebase as the provider family without falsely claiming live provider/package activation;
- `src/runtime/config/clientEnvironment.ts` explicitly maps client-safe `VITE_*` names to `EXPO_PUBLIC_*` names while excluding server-only Functions secrets/config;
- `scripts/validate-phase1d-data-firebase.mjs` and `migration:phase1d:*` commands enforce the seven controlling requirements and web/native import separation.

No Firebase/Firestore schema, rules, indexes, Functions implementation, billing behavior, product store, Brain formula, Vercel production ownership, or feature consumer was migrated by this candidate. Formal Phase 1D acceptance requires `npm run migration:phase1d:validate` in the dependency-capable Workflow 1 StackBlitz environment.

## Current production/reference architecture

**React + Vite remains the live production/reference web/PWA architecture until explicit Phase 1M cutover approval.**

- `src/main.jsx` continues to boot `src/legacy-app/App.jsx`.
- current product feature behavior remains under the existing legacy/reference owners.
- `vite.config.js`, `index.html`, `vercel.json`, current prerender/SEO scripts and `npm run build` remain the production web/PWA path.
- `capacitor.config.json` and Capacitor dependencies remain preserved until the later retirement/cutover step; removing the committed native project roots does not declare Capacitor/Vite retired.
- `src/app/**` remains the Expo Router universal route tree and still contains migration placeholders rather than migrated product feature UI.
- `src/platform/**`, `src/data/**`, and `src/runtime/**` are approved migration groundwork and must be preserved.
- generated Expo native `ios/` and `android/` projects are CNG outputs, not repository source of truth.

No Vercel production cutover, Firebase deployment, EAS release, native application cutover, or product-feature migration was performed by Phase 1B closure.

## Existing groundwork mapped to the controlling PDF

| Historical internal checkpoint | Existing implementation | Correct master-plan relationship |
| --- | --- | --- |
| `1B.1` | Expo SDK/TypeScript/Router/dev-client/config foundation | Phase 1B groundwork |
| `1B.2` | standard `src/app` route groups/shells, legacy app moved to `src/legacy-app` | early Phase 1F groundwork + Phase 1B router-root configuration |
| `1B.3` | Expo static-web/PWA/SEO source/export infrastructure | early Phase 1G groundwork + Phase 1B static-output configuration |
| `1B.4` | platform service/data adapter boundaries | early Phase 1D groundwork + Phase 1B item 9 boundary work |
| `1B.5` | Brain/domain/runtime compatibility and parity | substantial Phase 1C groundwork |
| `1B.6` | deterministic cross-foundation integration gate | internal validation checkpoint only |

Presence of early groundwork does not automatically accept later phases. Phase 1C is now accepted; Phase 1D is the active candidate and builds on the earlier adapter groundwork without reimplementing current Firebase behavior.

## External/native evidence not claimed

- no current Xcode compilation
- no current Android/Gradle compilation
- no simulator/physical-device validation
- no EAS Build/Submit/Update evidence
- no production native provider validation

These remain explicit when their controlling phase/gate requires them.

## Next authorized work

**Run the formal Phase 1D data/Firebase/environment gate.**

Deploy the current candidate under Workflow 1 and run `npm run migration:phase1d:validate` in StackBlitz. If it passes, Phase 1D can be reconciled to accepted together with the next authorized Phase 1E implementation checkpoint rather than creating a documentation-only handoff. No Firebase deployment or native provider release is required by this candidate.
