---
name: fitmacros-migration-control
description: Govern tasks that change or evaluate the fitmacros React Native / Expo migration state, including phase planning, implementation, audits, acceptance, recovery, and native ownership. Use for migration-control work, not unrelated product changes or routine non-migration tasks.
---

# fitmacros migration control

Use `docs/dev-rule/development-workflows.md` for how work is handed off and executed. Workflow selection does not redefine migration phases, gates, production ownership, recovery requirements, or approved branch topology. Do not create extra branches/tags or synchronization steps merely to implement a workflow; preserve only Git structures genuinely required by the controlling migration plan or an actual repository problem.

Apply root `AGENTS.md` guardrails. Paths below are repository-relative; migration document names refer to `docs/migration/react-native/`. This workflow does not expand user authorization.

## Establish authority and current state

1. Inspect branch, HEAD, worktree changes, and task-relevant code. Separate observed implementation from documented claims; prior session status is not current proof.
2. Read relevant sections of `docs/dev-rule/development-session-rules.md`, `MASTER-PLAN.md`, `STATUS.md`, and `CHECKPOINTS.md`. Locate the candidate active phase, its evidence ledger, and the original Universal React Native Migration Master Plan. The repository identifies it as `fitmacros_react_native_universal_migration_master_plan_2026-09-03.pdf`; locate the actual source without inventing its path.
3. Inspect the original plan's applicable phase, numbered requirements, prerequisites, and gate. Cite the page/section and exact requirement identifiers. The original plan controls sequencing over repository docs; the current checkout establishes what code exists. Never invent, rename, skip, or reorder phases. Historical `1B.1`–`1B.6` labels are internal checkpoints, not controlling phase numbers.
4. Verify preceding required gates against evidence before identifying the active formal phase. Preserve later-phase implementation as `pre-existing groundwork`; its presence neither accepts that phase nor authorizes entering it. Determine the active phase afresh rather than hard-coding it here.
5. If the original source is unavailable or authority/numbering is ambiguous, report what is missing and stop dependent phase decisions or mutations. For PDF/docs/code conflicts, report exact source citations, observed code, and the affected requirement/gate. Stop affected work for resolution; never silently reconcile conflicts, rewrite sequencing, or overwrite newer code to match a document.

## Read only relevant evidence

- `VALIDATION-MATRIX.md` and the active phase evidence document: checks and acceptance gates.
- `PARITY-MATRIX.md` and `BASELINE-INVENTORY.md`: affected product/platform contracts and reference evidence.
- `ARCHITECTURE-DECISIONS.md` and root `docs/architecture/repository-structure.md`: affected ownership and shared boundaries.
- `RISK-REGISTER.md`: recovery, destructive operations, and known blockers.
- Migration `README.md`: locate additional phase/evidence documents only as needed.

Inspect root `package.json` and relevant scripts before selecting validation commands. Read other documents indexed by `AGENTS.md` only when relevant. Reuse verified context unless sources or task scope changed; do not reload the entire documentation set for each small task.

## Required workflow output

Before implementation or an acceptance decision, present these six items. Mark unknowns explicitly:

1. **Current verified status** — branch/HEAD, relevant code, accepted versus candidate phase state, and pre-existing groundwork.
2. **Exact controlling requirement** — original-plan phase and numbered item(s), source citation, and authorized scope.
3. **Evidence/prerequisites** — requirement-to-code/evidence mapping, preceding gates, applicable recovery proof, conflicts, and missing evidence.
4. **Minimal safe plan** — smallest complete authorized change or audit, affected files, and ownership.
5. **Validation required** — focused implementation checks versus full formal acceptance gates, including applicable Web/PWA/iOS/Android evidence.
6. **Stop boundary** — exact authorized task/phase endpoint and blockers that stop dependent work.

## Execute and accept within bounds

- Before destructive migration operations, verify that the controlling requirement explicitly authorizes the operation, user scope covers it, prerequisites pass, and required recovery evidence exists. Inspect recovery refs named in `AGENTS.md`, resolved commits, and required preserved content. Ref names or old success reports alone are insufficient. Missing proof means stop; do not repair refs automatically.
- Do not force push or rewrite Git history. Do not move, delete, or force-update recovery refs.
- Do not transfer native-root ownership, remove/overwrite/regenerate committed `ios/` or `android/`, or run Expo Prebuild over them unless the controlling requirement and proven recovery gate authorize that transfer.
- Do not change Brain formulas in `src/core/engine/**` as a migration shortcut. Resolve architecture through appropriate shared boundaries.
- Run focused validation during implementation/debugging; run full gates only at formal acceptance. Never weaken tests to obtain a passing gate. Record actual commands, outcomes, platform/environment, and evidence provenance. Unavailable native validation remains unverified.
- Update relevant migration evidence/docs and `CHANGELOG.md` for accepted implementation only after actual evidence exists and within authorized write scope. Record failures, blockers, and unverified checks truthfully; planned checks are not passing evidence. Read-only audits report findings without editing docs.
- Declare a phase complete only after enumerating every controlling numbered requirement, verifying each against actual code/evidence, running all required acceptance validation, and satisfying every gate. Partial implementation or pre-existing groundwork is not completion.
- Summarize changed files, evidence, and remaining gaps against the six output items. Stop at the explicitly authorized phase/task boundary. Never automatically continue into the next phase or unrelated work.
