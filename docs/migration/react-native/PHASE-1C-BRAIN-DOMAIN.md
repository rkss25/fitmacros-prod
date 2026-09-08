# Phase 1C — Brain/domain contracts

Last updated: 2026-09-08

Controlling source: `fitmacros_react_native_universal_migration_master_plan_2026-09-03.pdf`, section 6.3.

Phase 1C preserves the existing canonical Brain/domain implementation while making its universal public boundary explicit and typed. It is not a Brain redesign or formula-conversion phase.

## Acceptance state

**ACCEPTED — 2026-09-07.**

The formal Workflow 1 StackBlitz gate `npm run migration:phase1c:validate` passed after deployment of the Phase 1C candidate:

- Phase 1C source validation — PASS;
- canonical Brain/domain compatibility — 31 named scenarios verified;
- focused Brain/domain/runtime/architecture regression — **56/56 test files, 404/404 tests passed**;
- `tsc --noEmit` — PASS with no TypeScript errors.

No Brain/domain behavior change was approved or detected.

### 2026-09-08 forward-compatibility validation hardening

A current Phase 1C source rerun initially produced false failures after Phase 1H added `src/runtime/auth/**`. The old validator treated every future `src/runtime/**` namespace as if Phase 1C owned it, even though the controlling Phase 1C scope is the Brain/domain compatibility runtime. Both guards are now correctly limited to `src/runtime/brain/**`, `src/runtime/domain/**` and `src/runtime/state/**`. Phase 1H auth/session platform/store orchestration remains governed by the Phase 1H validator.

This is a validator-ownership correction only. Canonical `src/core/engine/**`, `src/domain/**`, typed Brain/domain contracts, scenario fixtures and behavior are unchanged.

## Phase 1C requirement ledger

| # | Master-plan requirement | Accepted implementation/evidence | State |
| ---: | --- | --- | --- |
| 1 | Bring `src/core/engine` and `src/domain` into the universal architecture with the smallest structural change | Canonical `src/core/engine/**` and `src/domain/**` remain in place; `src/runtime/brain/**` delegates to `core/engine/publicRuntime`, and `src/runtime/domain/domainRuntime.ts` re-exports `domain/indexPublic` | **accepted** |
| 2 | Do not translate formulas during initial migration; existing JS is allowed under TypeScript compatibility | Brain/domain production implementation remains JavaScript; `tsconfig.json` keeps `allowJs: true` and `checkJs: false`; no algorithm translation was introduced | **accepted** |
| 3 | Port existing architecture/boundary tests and golden fixtures before moving dependent screens | Frozen 31-scenario baseline remains present; the formal focused suite passed 56/56 files and 404/404 tests | **accepted** |
| 4 | Create public typed interfaces around engine inputs/outputs and domain models | `src/runtime/domain/domainRuntime.contract.ts`, Brain runtime/state contracts and `src/runtime/index.ts` expose the stable typed public boundary | **accepted** |
| 5 | Keep Today/Insights/Projection consumers on approved public engine/view-model boundaries | Architecture tests passed for consumer, engine, guidance, projection and universal-runtime boundaries; no feature reaches into Brain internals | **accepted** |
| 6 | Preserve target provenance, review receipts, observed-TDEE windows, guidance suppression and other Brain v2 hardening | Canonical fixtures/scenarios protecting provenance, target snapshots, observed-TDEE, strategy review/lifecycle and suppression/conflict policy remain intact and passed | **accepted** |
| 7 | Treat Brain test drift as a migration blocker unless separately approved | `migration:phase1c:validate` enforces source ownership + Brain/domain/runtime/boundary tests + TypeScript; the gate passed without changing expectations or formulas | **accepted** |

## Public typed contract boundary

The runtime type layer describes stable public shapes without becoming a second business-logic owner.

- `src/runtime/domain/domainRuntime.contract.ts` — public profile, target provenance/macros, daily-history, weight-history, program-phase and date-range models.
- `src/runtime/state/brainRuntimeState.contract.ts` — typed platform-neutral snapshot consumed by the Brain runtime.
- `src/runtime/brain/brainRuntime.contract.ts` — typed engine input, stable top-level engine output, projection and Today/Insights presentation entry contracts.
- `src/runtime/index.ts` — public export surface for future universal consumers.

Canonical ownership remains:

- Brain formulas/orchestration: `src/core/engine/**`;
- domain/product rules: `src/domain/**`;
- public Brain runtime: `src/core/engine/publicRuntime.js` and `src/core/engine/indexPublic.js`;
- public domain barrel: `src/domain/indexPublic.js`;
- universal compatibility/type boundary: `src/runtime/**`.

No separate web/native Brain exists. Firebase, stores, React UI and platform/provider SDKs do not own Brain/domain calculation behavior.

## Formal validation command

```text
npm run migration:phase1c:validate
```

Accepted Workflow 1 evidence on 2026-09-07:

```text
Phase 1C Brain/domain source validation passed.
56 test files passed.
404 tests passed.
tsc --noEmit passed.
```

## Stop boundary

Phase 1C is complete. Phase 1D — Data, Firebase and environment abstraction is authorized next. Phase 1C acceptance does not authorize Brain formula changes, product-screen migration, production cutover, Firebase deployment, or native provider release.
