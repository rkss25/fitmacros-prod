# fitmacros React Native migration checkpoints

Last reconciled: 2026-09-06

## Core principle

**Small implementation scope, complete repository checkpoint, controlling PDF phase order.**

The high-level phase names/numbers come from `fitmacros_react_native_universal_migration_master_plan_2026-09-03.pdf`. Repository checkpoint labels may subdivide a phase for safe execution, but they must never rename later master-plan phases or change their order.

## Source-of-truth protocol

Every migration step must:

1. start from the latest user-approved complete repository ZIP;
2. read `docs/dev-rule/development-session-rules.md` and the migration control docs;
3. verify current code owners/tests before editing;
4. implement only the authorized master-plan phase/sub-checkpoint;
5. run all relevant validation available in the current environment;
6. record deferred checks truthfully;
7. update `STATUS.md`, parity/ADR/risk/validation docs, `CHANGELOG.md`, and other durable owners affected;
8. return one complete repository ZIP with project packaging rules preserved;
9. make that approved ZIP the next source of truth.

Never restart from an earlier checkpoint after later approved work exists.

## Controlling Phase 1 sequence

```text
Phase 1A — Freeze, inventory and executable baseline
→ Phase 1B — Create the Expo universal foundation
→ Phase 1C — Migrate Brain/domain contracts first
→ Phase 1D — Data, Firebase and environment abstraction
→ Phase 1E — Universal design system and UI primitives
→ Phase 1F — Expo Router and web route architecture
→ Phase 1G — Public website, SEO and PWA migration
→ Phase 1H — Authentication/session migration
→ Phase 1I — Protected feature migration sequence
→ Phase 1J — Web-only integrations inside the universal repo
→ Phase 1K — Vercel/build/release pipeline migration
→ Phase 1L — Continuous native compile gate
→ Phase 1M — Full parity, cutover and retirement
→ Phase 2 — Native mobile completion and polish
```

Protected-feature order under Phase 1I begins with onboarding + Profile fundamentals. It is **not** Phase 1C.

## Phase 1A closure

`PHASE-1A-CLOSURE.md` is the acceptance ledger.

Phase 1A is closed as of 2026-09-05. Item 2 remains satisfied by the exact-commit validation and explicit failure dispositions in `evidence/phase1a/EXACT-BASELINE-VALIDATION.md`; failed commands and blocked nested checks are not relabeled as passes.

Item 4 is closed by explicit user waiver, not screenshot completion. `evidence/phase1a/phase1a-item4-waiver.json` records that the user instructed the migration to move on without the authenticated/mobile runtime screenshots and confirmed an older legacy-repository backup is retained. The 20-state matrix stays preserved and incomplete. Phase 1B is now active; Phase 1C remains blocked until Phase 1B acceptance.

## Git/deployment recovery requirement

The immutable legacy archive recovery identity is:

- `fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip`
- SHA-256 `7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a`

The archive contains no `.git`. Therefore the real GitHub-backed workspace must still verify:

- an immutable pre-migration tag/commit;
- a recoverable React/Vite production branch/deployment state;
- the dedicated migration branch used for Phase 1 work.

Do not initialize unrelated Git history inside an archive merely to claim this requirement is complete.

## Historical internal checkpoint labels

The following labels are retained only for traceability of approved work already present in the repository:

| Internal label | Historical work | Master-plan mapping |
| --- | --- | --- |
| 1B.1 | Expo/TS/Router/dev-client foundation | Phase 1B groundwork |
| 1B.2 | route groups/platform shells | Phase 1F groundwork + Phase 1B router-root setup |
| 1B.3 | static web/PWA/SEO foundation | Phase 1G groundwork + Phase 1B static output |
| 1B.4 | service/data adapter boundaries | Phase 1D groundwork + Phase 1B item 9 |
| 1B.5 | Brain/domain/runtime compatibility | Phase 1C groundwork |
| 1B.6 | composed deterministic foundation gate | internal validation checkpoint only |

Do not delete or roll back this approved work. Also do not treat its presence as automatic acceptance of the corresponding master-plan phase.

## Master-plan Phase 1B acceptance ledger

The next implementation/audit must evaluate the nine section 6.2 requirements directly:

1. Expo SDK 57 + TypeScript + Expo Router using stable tooling.
2. `src/app` as Expo Router root and Metro web bundler.
3. static web output.
4. `expo-dev-client` + CNG, with generated native-project ownership transferred only after the immutable migration recovery tag safely preserves the Capacitor baseline.
5. `app.config.ts`, `eas.json`, and production identity `app.fitmacros.app` unless an explicit provider/store requirement proves otherwise.
6. real development/preview/production application variants that can coexist on devices.
7. exact supported Node 22 LTS patch + npm + committed lockfiles while preserving Functions compatibility.
8. Expo Doctor + Expo dependency validation repository scripts.
9. platform adapter directories + dependency-boundary tests before feature SDK imports.

A future Phase 1B checkpoint may be subdivided into small reviewable changes, but those sub-checkpoints must be named as subdivisions of **master-plan Phase 1B**, not as replacements for Phases 1C–1M.

## Checkpoint acceptance template

Every handoff records:

### Source

- input ZIP name
- input ZIP SHA-256 when practical
- controlling master-plan phase and sub-checkpoint

### Scope

- exact authorized requirement(s)
- explicit out-of-scope items

### Changed files

- full list
- architectural owner for each change

### Validation

- exact commands run
- pass/fail result
- exact blockers
- external/native/device validation deferred when not performed

### Release/deploy classification

- dependency install required: Yes/No
- Vercel deploy required: Yes/No
- Firebase deploy required: Yes/No
- EAS build/update required: Yes/No
- local iOS build required: Yes/No
- local Android build required: Yes/No

### Output

- complete repository ZIP
- SHA-256
- next authorized master-plan phase/sub-checkpoint

## Production-fix reconciliation rule

If production React/Vite receives a fix after the migration fork:

1. record it in `LEGACY-PORT-LEDGER.md`;
2. determine whether the same behavior exists in the universal migration architecture;
3. port/reimplement it at the correct shared/domain/platform layer;
4. validate parity;
5. close the ledger row only with evidence.

Before production cutover, run a reconciliation/freeze window so no legacy fix is lost.

## Current exact next checkpoint

**Phase 1B item 4 — verify Git recovery, then transfer native-project ownership to CNG.**

Phase 1A item 4 is explicitly waived and no further runtime screenshot work is required for Phase 1A. Durable Phase 1A evidence identifies exact pre-migration commit `8b51ec5465b22f3d07060d04f37852649a5cdcd8`; do not rescan history or substitute another commit. In the GitHub-backed checkout, use `npm run migration:phase1b:git:find-baseline` to confirm that exact commit is available, create/preserve `pre-rn-migration-2026-09-03` and `legacy/react-vite-production` at that commit, continue from `migration/react-native-universal`, then run `npm run migration:phase1b:git:verify`. Only after recovery proof passes may `npm run migration:phase1b:native:transfer` stage removal of tracked legacy `ios/` and `android/` from the migration branch. Then run the Phase 1B acceptance gates. Stop before Phase 1C unless Phase 1B is formally accepted.
