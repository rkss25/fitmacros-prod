# fitmacros React Native migration status

Last updated: 2026-09-07

## Current controlling master-plan phase

**Phase 1C — Migrate Brain/domain contracts first: implementation candidate active. Source/static contract validation passes; the dependency-backed Brain/domain regression + TypeScript gate remains pending before formal acceptance.**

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


## Phase 1C implementation candidate — 2026-09-07

The current Phase 1C candidate preserves `src/core/engine/**` and `src/domain/**` byte-for-byte while completing the typed universal boundary around them:

- `src/runtime/domain/domainRuntime.contract.ts` now defines explicit public profile, target-provenance/macros, daily-history, weight-history, program-phase and date-range models;
- `src/runtime/state/brainRuntimeState.contract.ts` consumes those domain models for the platform-neutral Brain snapshot;
- `src/runtime/brain/brainRuntime.contract.ts` exposes typed engine input, stable top-level engine output and Today/Insights/Projection public contracts;
- `src/runtime/index.ts` exports the public type surface for later universal consumers;
- `scripts/validate-phase1c-brain-domain.mjs` and `migration:phase1c:*` scripts enforce canonical ownership, the frozen 31-scenario baseline, Brain v2 hardening fixtures, consumer boundaries and formal type/test acceptance.

Current source/static evidence:

- `npm run migration:phase1c:source:validate` — **PASS**;
- isolated dependency-free TypeScript compile of non-test `src/runtime/**` — **PASS**;
- canonical `src/core/engine/**` deterministic tree hash before/after this implementation remained `31c3b3332d9c78181f9c621302945812bc9aaf87809649163bb12a4725f42c97` across 118 files;
- canonical `src/domain/**` deterministic tree hash before/after remained `45a042ca2c1dbd6a1ed8b6aaefd96ec25e5342940b4b77be31a42688f54a1450` across 32 files;
- the frozen scenario fixture SHA-256 remains `3c2b145cebd6d7351ca0e5edf9cd0f221e1fee190415b125138af32c60b6a16a` and the catalog remains 31 scenarios.

The AI environment could not complete `npm ci` within the execution window, so current `vitest`/repository `expo:typecheck` execution is **pending rather than claimed**. Formal Phase 1C acceptance therefore requires `npm run migration:phase1c:validate` in the dependency-capable Workflow 1 StackBlitz environment after this repository is deployed. Phase 1D remains unauthorized until that gate passes and the Phase 1C ledger is reconciled to accepted.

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

Presence of early groundwork does not automatically accept later phases. Phase 1C must begin by auditing its actual numbered requirements against the current code and preserving the already-approved Brain/domain groundwork rather than reimplementing it.

## External/native evidence not claimed

- no current Xcode compilation
- no current Android/Gradle compilation
- no simulator/physical-device validation
- no EAS Build/Submit/Update evidence
- no production native provider validation

These remain explicit when their controlling phase/gate requires them.

## Next authorized work

**Complete the formal Phase 1C acceptance gate.**

Deploy the current Phase 1C candidate under Workflow 1 and run `npm run migration:phase1c:validate` in StackBlitz. If the source, focused Brain/domain regression and TypeScript checks all pass, reconcile `PHASE-1C-BRAIN-DOMAIN.md` and the migration status to accepted. Do not begin Phase 1D before that formal acceptance.
