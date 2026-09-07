# Phase 1B — Expo universal foundation

Last updated: 2026-09-07

Controlling source: `fitmacros_react_native_universal_migration_master_plan_2026-09-03.pdf`, section 6.2.

This ledger uses the **real nine numbered Phase 1B requirements**. Historical repository labels `1B.1` through `1B.6` are implementation-history names only.

## Phase 1A entry condition

Phase 1A is closed. Phase 1A item 4 runtime screenshot completion remains explicitly waived by the user rather than falsely reported as completed evidence.

## Phase 1B requirement ledger

| # | Master-plan requirement | Current verified implementation | State |
| ---: | --- | --- | --- |
| 1 | Expo SDK 57 + TypeScript + Expo Router using stable tooling | Expo SDK 57, React Native 0.86, React 19.2.3, Expo Router, strict TypeScript and committed npm lockfile are present; resolved versions are stable | **accepted** |
| 2 | `src/app` Router root + Metro web bundler | standard `src/app/**`, `metro.config.cjs`, `expo-router/entry`, `web.bundler='metro'` | **accepted** |
| 3 | static web output | `web.output='static'`; Expo static export/web validation infrastructure is present and previously dependency-validated | **accepted** |
| 4 | `expo-dev-client` + CNG; remove committed native projects after safe recovery | `expo-dev-client` is installed/configured; isolated CNG validation exists; root `ios/` and `android/` have been removed from the migration repository and remain ignored/generated CNG outputs. Recovery is satisfied by the explicit 2026-09-07 backup exception | **accepted** |
| 5 | `app.config.ts` + `eas.json`, preserve production app identity | both are present; production iOS/Android identity remains `app.fitmacros.app` | **accepted** |
| 6 | development/preview/production application variants | development `app.fitmacros.app.dev`, preview `app.fitmacros.app.preview`, production `app.fitmacros.app`, with independent URL schemes | **accepted** |
| 7 | exact Expo-57-supported Node 22 patch + npm/lockfiles + Functions compatibility | `.nvmrc` and EAS profiles pin `22.23.1`; root npm remains `npm@10.9.2`; Functions remain Node 22 | **accepted** |
| 8 | Expo Doctor + Expo dependency validation scripts | `expo:doctor` and `expo:deps:check` remain repository scripts | **accepted** |
| 9 | platform adapter directories + dependency-boundary tests | `src/platform/**`, `src/data/contracts/**`, `.web/.native` boundaries and architecture/source guards are present | **accepted** |

## Application variant contract

`FITMACROS_APP_VARIANT` remains the single Expo configuration selector.

| Variant | Display name | iOS bundle / Android package | URL scheme | EAS profile |
| --- | --- | --- | --- | --- |
| development | `fitmacros dev` | `app.fitmacros.app.dev` | `fitmacros-dev` | `development` |
| preview | `fitmacros preview` | `app.fitmacros.app.preview` | `fitmacros-preview` | `preview` |
| production | `fitmacros` | `app.fitmacros.app` | `fitmacros` | `production` |

Provider registrations for the additional development/preview identifiers remain later-phase work and are not fabricated here.

## Node contract

The repository pins Node **22.23.1** in `.nvmrc` and every EAS build profile. Root `packageManager` remains `npm@10.9.2`; Firebase Functions remain on engine major `22`.

## Phase 1B item 4 — approved backup recovery exception

The original master plan required a safe recovery point before removing the committed legacy Capacitor native projects. On 2026-09-07 the user explicitly approved a simpler recovery mechanism for this checkpoint because multiple complete legacy backups already exist and additional branch/tag recovery work had become unnecessary operational complexity.

The accepted recovery evidence is recorded in:

`docs/migration/react-native/evidence/phase1b/native-ownership-backup-exception.json`

It pins the known full legacy baseline archive:

- `fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip`
- SHA-256 `7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a`

and records the user's confirmation that additional full legacy backups are retained.

This is an **explicit later user override of the Git-specific recovery mechanism only**. It does not weaken the requirement that the legacy native implementation remain recoverable, and it does not claim any Git tag/branch was verified.

Native ownership after transfer:

- root `ios/` and `android/`: absent from repository source;
- `.gitignore` / `.easignore`: continue to exclude `/ios` and `/android`;
- CNG source of truth: `app.config.ts`, Expo config/plugins and other persistent native configuration;
- generated Expo native projects: disposable/ignored build outputs, not long-term repository source;
- `src/main.jsx`, `src/legacy-app/**`, `capacitor.config.json`, Vite production web/PWA and current backend/provider contracts: preserved until their later controlling cutover/retirement steps.

## Validation evidence

Current 2026-09-07 source/static validation after transfer:

```text
npm run migration:phase1b:source:validate                  PASS
node scripts/validate-expo-foundation.mjs                  PASS
node scripts/validate-expo-routing.mjs                     PASS
node scripts/validate-expo-web-foundation.mjs --source-only PASS
node scripts/validate-platform-service-adapters.mjs        PASS
node scripts/validate-brain-runtime-compatibility.mjs      PASS (31 named scenarios)
node scripts/validate-foundation-integration.mjs           PASS
node scripts/validate-expo-public-assets.mjs               PASS (110 canonical food icons + root assets)
npm run deployment:validate                                PASS
npm run release:workflow:validate                          PASS
npm run baseline:validate                                  PASS
```

The current AI environment could not complete `npm ci` within the available execution window, so dependency-backed Expo commands were not rerun here and are not falsely reported as current executions. The accepted 2026-09-04 dependency-backed foundation evidence remains applicable because this checkpoint did not change dependency versions, lockfile, `app.config.ts`, `eas.json`, Brain/domain formulas, web foundation, platform adapters, or product behavior:

- focused Brain/runtime: 45/45;
- full Vitest: 246/246 files, 1347/1347 tests;
- TypeScript and lint;
- Expo static export + generated web/PWA/SEO validation;
- isolated CNG/prebuild validation;
- legacy Vite production build;
- 29-route prerender/SEO validation.

`npm run migration:phase1b:validate` now maps to the comprehensive deterministic integration gate when dependencies are available. `expo:doctor` remains a separate network-sensitive diagnostic; known external service failures are documented rather than misreported as project source failures.

## Phase decision

**Phase 1B is accepted.**

All nine requirements are satisfied, including item 4 under the explicit user-approved backup-recovery exception. No native compile/launch, EAS release, store validation, production cutover, Firebase deployment, or product feature migration is claimed by this closure.

The next authorized controlling phase is **Phase 1C — Migrate Brain/domain contracts first**. Existing Phase 1C groundwork must be audited and preserved; do not reimplement or alter Brain formulas simply because the formal phase is now beginning.
