# Phase 1B — Expo universal foundation

Last updated: 2026-09-06

Controlling source: `fitmacros_react_native_universal_migration_master_plan_2026-09-03.pdf`, section 6.2.

This ledger uses the **real nine numbered Phase 1B requirements**. Historical repository labels `1B.1` through `1B.6` are retained only as implementation-history names and must not replace the master-plan sequence.

## Phase 1A entry condition

Phase 1A is closed as of 2026-09-05 with an explicit user waiver of Phase 1A item 4 runtime screenshot completion. The waiver is recorded in `evidence/phase1a/phase1a-item4-waiver.json`; missing runtime screenshots are not represented as passed evidence. This authorizes Phase 1B to proceed but does **not** waive this phase's independent Git recovery/native-ownership safety requirement.

## Requirement ledger

| # | Master-plan requirement | Current verified implementation | State |
| ---: | --- | --- | --- |
| 1 | Expo SDK 57 + TypeScript + Expo Router using stable tooling | Expo SDK 57 dependencies, React Native 0.86, React 19.2.3, Expo Router, strict TypeScript and committed npm lockfile are present; resolved lock versions are stable, not prerelease | **implemented** |
| 2 | `src/app` Router root + Metro web bundler | standard `src/app/**`, `metro.config.cjs`, `expo-router/entry`, `web.bundler='metro'` | **implemented** |
| 3 | static web output | `web.output='static'`; existing Expo static export/export validation remains available | **implemented** |
| 4 | `expo-dev-client` + CNG; remove committed generated native projects after recovery tag | `expo-dev-client` is installed/configured; isolated clean CNG validation exists; `/ios` and `/android` are now ignored as generated CNG roots. The legacy Capacitor directories are still physically present in this ZIP because the required Git tag/branch proof cannot be verified without `.git` | **repo-side implementation complete; ownership transfer externally blocked** |
| 5 | `app.config.ts` + `eas.json`, preserve production app identity | both files are present; production iOS/Android identity remains `app.fitmacros.app` | **implemented** |
| 6 | development/preview/production application variants | explicit EAS-selected variants now exist: development `app.fitmacros.app.dev`, preview `app.fitmacros.app.preview`, production `app.fitmacros.app`, each with an independent URL scheme | **implemented; dependency-backed config validation pending in a complete workspace** |
| 7 | exact Expo-57-supported Node 22 patch + npm/lockfiles + Functions compatibility | `.nvmrc` and all EAS build profiles pin `22.23.1`; repo tooling activates that exact patch; root npm remains `npm@10.9.2`; Functions remain Node 22; package lock remains committed and dependency versions unchanged | **implemented** |
| 8 | Expo Doctor + Expo dependency validation scripts | `expo:doctor` and `expo:deps:check` remain repository scripts | **implemented** |
| 9 | platform adapter directories + dependency-boundary tests | `src/platform/**`, `src/data/contracts/**`, `.web/.native` boundaries and architecture/source guards are present | **implemented** |

## Application variant contract

`FITMACROS_APP_VARIANT` is the single Expo configuration selector.

| Variant | Display name | iOS bundle / Android package | URL scheme | EAS profile |
| --- | --- | --- | --- | --- |
| development | `fitmacros dev` | `app.fitmacros.app.dev` | `fitmacros-dev` | `development` |
| preview | `fitmacros preview` | `app.fitmacros.app.preview` | `fitmacros-preview` | `preview` |
| production | `fitmacros` | `app.fitmacros.app` | `fitmacros` | `production` |

When `FITMACROS_APP_VARIANT` is absent, `app.config.ts` deliberately defaults to **production** so generic static export/config inspection preserves the canonical production identity. EAS profiles select their variant explicitly.

These variant identities only establish Phase 1B coexistence. Firebase/Auth/billing/provider registrations for the additional bundle/package identifiers belong to their later controlling phases and must not be invented here.

## Node contract

Expo SDK 57's documented minimum Node line is 22.13.x. The repository pins **Node 22.23.1** in `.nvmrc` and every EAS build profile, matching the current Expo SDK 57 EAS build image at this checkpoint while remaining within the required Node 22 LTS line.

`functions/package.json` remains on Firebase Functions Node `22`; no backend dependency or runtime behavior changed.

## CNG/native ownership safety gate

The controlling plan requires the old committed Capacitor `ios/` and `android/` projects to be preserved by an immutable pre-migration Git recovery point before the migration branch removes them and makes CNG authoritative.

This ZIP contains no `.git`, therefore deletion is **not authorized inside this handoff environment**.

Required Git contract:

- immutable baseline tag: `pre-rn-migration-2026-09-03`
- active Phase 1 branch: `migration/react-native-universal`
- production `main` remains the React/Vite production branch during Phase 1
- the tag target must match the Phase 1A immutable baseline fingerprints

Repo helpers:

```bash
npm run migration:phase1b:git:find-baseline
npm run migration:phase1b:git:verify
npm run migration:phase1b:native:transfer
```

Durable Phase 1A evidence already records exact validated baseline commit `8b51ec5465b22f3d07060d04f37852649a5cdcd8` in `evidence/phase1a/EXACT-BASELINE-VALIDATION.md` and the Phase 1A closure ledger. The finder therefore resolves that exact commit directly instead of rescanning repository history or trying to rediscover it from a second fingerprint system. It verifies expected legacy React/Vite/Capacitor markers are present and checked migration-only paths are absent. The verifier reads the current branch directly from `.git/HEAD`, requires `pre-rn-migration-2026-09-03` and `legacy/react-vite-production` to resolve to the exact validated baseline commit, refreshes `origin` with plain `git fetch`, and requires the active `migration/react-native-universal` branch plus both recovery refs to be preserved remotely. The transfer helper remains minimal-Git compatible: it uses plain `git status`, removes the native roots through the filesystem only after recovery proof and a clean tree, and restores them unless plain `git status` proves both roots are tracked deletions.

Only after those checks pass may the migration branch remove tracked `ios/` and `android/`. CNG then remains the owner; generated native roots stay ignored/untracked.

## Validation commands

Source-level Phase 1B audit:

```bash
npm run migration:phase1b:source:validate
```

Dependency-backed variant/config/CNG validation in a complete workspace:

```bash
npm ci
npm run expo:variants:validate
npm run expo:foundation:validate
npm run expo:native:prebuild:validate
npm run expo:typecheck
npm run expo:deps:check
```

Formal Phase 1B gate after Git recovery and native ownership transfer:

```bash
npm run migration:phase1b:validate
npm run expo:integration:gate
npm run expo:doctor
```

`expo:doctor` remains separate from deterministic acceptance evidence because some checks depend on Expo/React Native Directory network services.

## Phase decision

**Phase 1B is active and not yet formally accepted in this ZIP.**

Items 1–3 and 5–9 are implemented. Item 4 is correctly stopped at its explicit safety condition: the real Git recovery tag/branch proof must exist before committed legacy native projects are removed from the migration branch.

Do not start Phase 1C merely because later-phase groundwork already exists in the repository. First complete the external Git ownership-transfer gate and rerun the Phase 1B acceptance commands from the real migration branch.
