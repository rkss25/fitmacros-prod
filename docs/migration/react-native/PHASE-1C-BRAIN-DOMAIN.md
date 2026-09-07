# Phase 1C — Brain/domain contracts

Last updated: 2026-09-07

Controlling source: `fitmacros_react_native_universal_migration_master_plan_2026-09-03.pdf`, section 6.3.

Phase 1C preserves the existing canonical Brain/domain implementation while making its universal public boundary explicit and typed. It is not a Brain redesign or formula-conversion phase.

## Entry condition

Phase 1B is accepted. Expo CNG owns generated native roots, while the production/reference React + Vite web/PWA remains active until the later cutover gate.

## Phase 1C requirement ledger

| # | Master-plan requirement | Current implementation | State |
| ---: | --- | --- | --- |
| 1 | Bring `src/core/engine` and `src/domain` into the universal architecture with the smallest structural change | Canonical `src/core/engine/**` and `src/domain/**` remain in place; `src/runtime/brain/**` delegates to `core/engine/publicRuntime`, and `src/runtime/domain/domainRuntime.ts` re-exports `domain/indexPublic` | **source-verified; formal gate pending** |
| 2 | Do not translate formulas during initial migration; existing JS is allowed under TypeScript compatibility | Brain/domain production implementation remains JavaScript; `tsconfig.json` keeps `allowJs: true` and `checkJs: false`; no algorithm translation is included | **source-verified; formal gate pending** |
| 3 | Port existing architecture/boundary tests and golden fixtures before moving dependent screens | The frozen 31-scenario Phase 1A Brain/domain baseline remains present; runtime parity plus engine/domain/consumer boundary tests are retained | **source-verified; formal gate pending** |
| 4 | Create public typed interfaces around engine inputs/outputs and domain models | `src/runtime/domain/domainRuntime.contract.ts` defines stable profile/target/history/program-phase/date-range contracts; Brain runtime/state contracts consume those types and expose the stable top-level engine output | **source-verified; formal gate pending** |
| 5 | Keep Today/Insights/Projection consumers on approved public engine/view-model boundaries | Existing architecture tests restrict these consumers to `indexPublic` / `publicRuntime`; no feature reaches into Brain internals | **source-verified; formal gate pending** |
| 6 | Preserve target provenance, review receipts, observed-TDEE windows, guidance suppression and other Brain v2 hardening | The canonical scenario catalog still includes the provenance, target-snapshot, observed-TDEE, strategy-review, terminal-window and conflict-suppression fixtures that protect these contracts | **source-verified; formal gate pending** |
| 7 | Treat Brain test drift as a migration blocker unless separately approved | `migration:phase1c:validate` requires the source contract, canonical scenario/boundary test suite and TypeScript gate; no baseline or expectation is rewritten to hide drift | **formal gate pending** |

## Public typed contract boundary

The runtime type layer deliberately describes stable public shapes without becoming a second business-logic owner.

- `src/runtime/domain/domainRuntime.contract.ts` — public profile, target provenance/macros, daily-history, weight-history, program-phase and date-range models.
- `src/runtime/state/brainRuntimeState.contract.ts` — typed platform-neutral snapshot consumed by the Brain runtime.
- `src/runtime/brain/brainRuntime.contract.ts` — typed engine input, stable top-level engine output, projection and Today/Insights presentation entry contracts.
- `src/runtime/index.ts` — public export surface for future universal consumers.

The contracts remain extensible because the canonical JavaScript Brain/domain objects carry additional validated fields that later feature-specific migration phases may type more narrowly. Extensibility is not permission to move formulas or persistence/provider decisions into the type layer.

## Brain/domain ownership preserved

Canonical owners remain:

- Brain formulas/orchestration: `src/core/engine/**`;
- domain/product rules: `src/domain/**`;
- public Brain runtime: `src/core/engine/publicRuntime.js` and `src/core/engine/indexPublic.js`;
- public domain barrel: `src/domain/indexPublic.js`;
- universal compatibility/type boundary: `src/runtime/**`.

No separate web/native Brain exists. No Firebase, store, React UI, Capacitor, React Native Firebase or other provider SDK is allowed to own Brain/domain calculation behavior in `src/runtime/**`.

## Phase 1C validation contract

Source/static:

```text
npm run migration:phase1c:source:validate
```

Focused Brain/domain regression:

```text
npm run migration:phase1c:test
```

Formal Phase 1C acceptance:

```text
npm run migration:phase1c:validate
```

The formal gate combines the source contract, canonical Brain/domain/runtime/boundary tests and `tsc --noEmit`. Any equivalent-input Brain output drift blocks acceptance unless the user separately approves a Brain behavior change.

Current candidate evidence:

- `migration:phase1c:source:validate` passes, including all 31 frozen Brain scenarios and domain validation.
- Repository hygiene, deployment workflow, release workflow, baseline validation and foundation integration checks pass.
- A dependency-free TypeScript compile of the non-test universal runtime source passes in the AI environment.
- The canonical `src/core/engine/**` and `src/domain/**` source hashes remain unchanged from the Phase 1C entry state.
- The AI environment could not complete `npm ci`, so the dependency-backed focused Vitest suite and repository `expo:typecheck` remain part of the formal StackBlitz acceptance gate. Phase 1C is not accepted until `npm run migration:phase1c:validate` passes.

## Stop boundary

Phase 1C ends at the Brain/domain typed-contract and parity gate. It does not begin Phase 1D Firebase/data/environment implementation, migrate product screens, alter Brain formulas, or change production ownership.
