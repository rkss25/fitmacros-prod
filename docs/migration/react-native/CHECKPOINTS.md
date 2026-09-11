# fitmacros React Native migration checkpoints

Last reconciled: 2026-09-11

## 2026-09-08 validation checkpoint policy

Phase 1E–1J are accepted at the current repository checkpoint after direct code audit and accumulated implementation evidence. Routine validators must remain small, deterministic and proportional to touched scope. Do not recursively replay accepted phases or treat stale mocks, shared-process Firebase state, exact-copy checks or shell orchestration hangs as product blockers unless they expose an actual implementation requirement failure.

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

Item 4 is closed by explicit user waiver, not screenshot completion. `evidence/phase1a/phase1a-item4-waiver.json` records that the user instructed the migration to move on without the authenticated/mobile runtime screenshots and confirmed an older legacy-repository backup is retained. The 20-state matrix stays preserved and incomplete. Phase 1B subsequently closed on 2026-09-07; Phase 1C is accepted after its 56-file / 404-test + TypeScript Workflow 1 gate; Phase 1D is accepted after its source/adapter + 8-file / 30-test + TypeScript Workflow 1 gate. On 2026-09-07 the user accepted Phase 1E for sequencing while deferring its formal validation, then explicitly authorized Phase 1F.

## Native recovery requirement

The legacy recovery identity retained for Phase 1B item 4 is:

- `fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip`
- SHA-256 `7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a`

On 2026-09-07 the user explicitly approved the checksum-pinned full legacy archive plus additional user-retained full legacy backups as sufficient recovery protection for native-project ownership transfer. This exception is recorded in `evidence/phase1b/native-ownership-backup-exception.json` and supersedes only the Git-specific tag/branch recovery mechanism for this completed Phase 1B checkpoint.

Do not invent, repair, or require extra Git recovery refs for Phase 1B item 4 unless new contradictory evidence appears.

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
4. `expo-dev-client` + CNG, with native-project ownership transferred after safe legacy recovery is preserved. For the accepted 2026-09-07 checkpoint, the user-approved checksum-pinned backup exception satisfies that recovery condition.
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

## Phase 1I sequencing disposition and Phase 1J checkpoint — 2026-09-07

The user explicitly accepted Phase 1I for migration sequencing while keeping its formal dependency-backed/native evidence deferred, then authorized Phase 1J as the final implementation phase for this session. No deferred Phase 1E–1I command/evidence is represented as a pass.

The Phase 1J implementation candidate covers all six controlling web-integration requirements: Paddle, AdSense, Turnstile, GA4 and Sentry are isolated behind explicit web adapters/composition ownership while native/universal paths stay browser-provider-free. Source validation passes. See `PHASE-1J-WEB-INTEGRATIONS.md`.

## Current exact next checkpoint

**The Expo-forward Phase 1 web checkpoint is accepted for migration sequencing, and Phase 2A is active but remains open as of 2026-09-11.**

The exact Phase 2A repository passed Expo dev startup, Phase 2A source validation, resolved variant validation, development CNG prebuild, and the 100-route Expo web export in StackBlitz. The same run failed strict TypeScript with 10 errors in 8 files and reported Expo SDK patch drift in Doctor. This corrective checkpoint fixes those deterministic type owners and aligns `expo` / `expo-router` to the SDK 57 patch levels reported by Doctor.

Before EAS project linkage, rerun `npm ci`, `npm run migration:phase2a:validate`, `npm run native:doctor`, `npm run native:prebuild:development`, and `npm run web:build` in the dependency/network-capable Git-backed workspace. Also verify `.expo` tracking there because the source ZIP proves the ignore rule exists but does not include Git metadata. Only after those deterministic gates are clean should Phase 2A proceed to EAS linkage, remote credential status, and actual iOS/Android development build + launch evidence. Those native launches are also the evidence needed to close the deferred Phase 1 native-viability hard-exit portion. Phase 2B remains blocked until Phase 2A closes.

