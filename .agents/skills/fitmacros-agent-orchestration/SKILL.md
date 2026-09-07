---
name: fitmacros-agent-orchestration
description: Plan, assign, isolate, coordinate, review, and integrate multiple Codex agents for fitmacros. Use when a task requests parallel agents, delegation, independent agent review, or assessment of whether multi-agent work is appropriate. Select safe sequential work when dependencies or shared ownership make parallelism risky; do not spawn agents merely because this skill is loaded.
---

# fitmacros agent orchestration

Use `docs/dev-rule/development-workflows.md` for the active development workflow. Direct local coding-agent work is Workflow 3 and must be explicitly selected by the user; do not infer it merely because Codex/Claude tooling or a Mac exists. Workflow 1/2 handoffs remain full-repository ZIP based. Do not duplicate the workflow definitions here.

Follow root `AGENTS.md`. Read applicable sibling skills by their `../<skill-name>/SKILL.md` paths: `fitmacros-migration-control` for sequencing, `fitmacros-validation-evidence` for proof, `fitmacros-git-native-safety` for worktrees/integration/recovery, and `fitmacros-expo-native` for native work. Do not reproduce their workflows in worker prompts.

Use a lead/reviewer model: lead/integrator → bounded implementation, validation, or specialist workers → lead review/integration → required acceptance gate. Optimize elapsed development time without increasing architecture, merge, source-of-truth, or migration risk, not agent count. Follow active tool/delegation permissions; loading this skill alone does not authorize spawning agents, Git mutations, or expanded task scope.

## Decide the task graph before delegation

Identify the user-approved outcome and controlling architecture/migration constraints. Divide significant work into candidate workstreams, name their authoritative files/components, and label relationships `independent`, `depends-on`, `blocks`, or `shared-owner conflict`. Reserve shared owners, determine safe concurrency, and define each worker's completion/evidence criteria before launch.

Parallelism is appropriate for independent audits, separate evidence collection, documentation review alongside implementation, web/native validation of stable source, non-overlapping feature owners, research separate from implementation, or accessibility/performance/SEO reviews of defined behavior. Use bounded interfaces where streams interact.

Keep execution sequential when one stream changes another's prerequisites or architecture, a gate blocks dependent work, shared components/stores/domain owners overlap, broad refactors compete, or native ownership/recovery operations are involved. Do not create parallel work merely because tools support it. A sequential decision is a valid orchestration outcome.

Choose one mode explicitly:

- **A — Audit swarm:** independent read-only specialists; no worker writes; lead consolidates findings.
- **B — Parallel implementation:** write workers in isolated worktrees with separable file/domain ownership.
- **C — Implementation + independent review:** one implementer and a separate read-only reviewer; default for risky shared-component work. Review a stable snapshot after dependent implementation is ready, not a moving checkout. Independent review preparation may overlap implementation.

## Assign roles and reserve owners

The lead owns source inspection, decomposition, contracts, dependency ordering, concurrency, source-of-truth reconciliation, shared-owner allocation, review, deliberate conflict resolution, integration, required gates/evidence decisions, and the authorized stop boundary. Run or delegate cumulative checks and update final evidence/docs only when authorized. Worker test success never replaces lead review.

Implementation workers modify only assigned owners, make the smallest complete change, avoid unrelated refactors, run focused checks, report assumptions/issues, and stop at completion. Validation/review workers independently inspect behavior and evidence for regressions, architecture, accessibility, console, and type issues; prefer read-only work and do not opportunistically rewrite implementation. Specialists (SEO/content, accessibility, performance, native, Firebase/data, Brain/domain, parity, or copy) advise or edit only their assigned boundary. Workers cannot redefine architecture, migration sequence, or acceptance criteria.

Normally reserve shared/high-risk owners to the lead: `package.json`, `package-lock.json`, `app.config.ts`, `eas.json`, routing roots/layouts, design tokens/primitives, central stores, domain contracts, migration status/gate docs, and root build/config files. If a worker needs one, assign exclusive ownership and sequence dependent workers around it. Coordinate any intentional overlap explicitly before edits.

## Isolate workers and resources

Use git-native-safety for worktree creation/removal and integration operations. Give each independent write worker its own worktree, task branch where necessary, defined source commit, assigned owners, do-not-touch list, and completion criteria. Verify tools actually execute in that worktree; shared tool availability does not imply isolation. Do not allow uncoordinated writes to the same files across worktrees.

Read-only workers may inspect the main migration checkout only if their actions cannot change its state. Checks that generate files, install dependencies, or mutate outputs need isolation; historical/risky inspections should use separate worktrees. Never let a worker reset the lead checkout, force push, move recovery refs, delete another worker's worktree, or integrate its own result unless integration is explicitly assigned. Such assignment does not waive Git safety rules.

Allocate resource usage as well as files: CPU/RAM, simulators/emulators, Metro ports, build caches, generated native outputs, Firebase emulators, and local servers. Parallelize independent checks such as web build/native compile or accessibility/tests only when isolated outputs and available resources permit. Coordinate ports/output directories explicitly; serialize heavy commands that compete or mutate shared outputs.

## Worker assignment contract

Give each worker a concise contract containing:

1. **Objective**
2. **Source commit / base state** — include relevant approved uncommitted input explicitly.
3. **Applicable fitmacros skills** — point to `AGENTS.md` and only relevant skills/docs.
4. **Assigned files/owners**
5. **Explicit do-not-touch areas**
6. **Dependencies/prerequisites** — including what must finish before dependent work.
7. **Allowed operations** — read/write, validation, and any specifically authorized Git actions.
8. **Required focused validation**
9. **Expected deliverable** — diff/findings/evidence and completion criteria.
10. **Stop boundary** — blocked conditions and forbidden scope expansion.

Supply the minimum context needed, not full project history. Require workers to report ownership or source conflicts before expanding edits.

Require this completion report:

1. Completed / blocked / partial status.
2. Exact changed files (or none).
3. Concise explanation of each change/finding.
4. Validation commands/results.
5. Assumptions.
6. Unresolved risks.
7. Source-of-truth or other-worker conflicts.
8. Shared-owner integration needed.
9. Branch/worktree state.
10. Explicit stop confirmation.

A worker saying “done” is not integration approval.

## Review, detect staleness, and integrate

Before integration, verify the worker's intended base and inspect its full diff. Confirm owner boundaries, absence of unrelated edits, architecture/source-of-truth compliance, and validation evidence. Compare dependent/parallel outputs and resolve semantic conflicts deliberately; never blindly merge because individual checks pass.

Compare worker base with current integration HEAD and relevant dirty state, shared-file changes, and dependency/config changes since start. If assumptions became stale, update/restart from current source or rebase/rerun only when safe and authorized under git-native-safety. Never overwrite newer approved work with an older result or mechanically resolve semantic conflicts.

Integrate only reviewed, approved outputs in dependency order using the least risky Git method appropriate to the repository and current authorization. A delegation instruction is not permission to commit, push, or rewrite history. Rerun affected combined validation after integration; individually passing branches do not prove the combined state. Run required cumulative gates at formal acceptance through validation-evidence and migration-control. Do not integrate documentation claiming completion before the integrated state proves it.

## Keep parallelism efficient

Prefer one capable lead and only as many narrow workers as useful independent work supports. Use concise prompts, repository skills, focused reads/checks, and avoid duplicate audits, full-plan rereads, full-repo scans, or repeated full gates during implementation. Keep a source/evidence summary so workers need not independently rediscover the same facts.

Reserve stronger reasoning for architecture, phase/gate acceptance, destructive Git/native decisions, and difficult integration. Routine workers may use lighter models when risk permits and active model-selection instructions allow it; otherwise preserve configured/inherited settings. Do not give every worker expensive settings by default.

## Required orchestration reports

Before launching parallel work, report:

1. **User-approved objective**
2. **Proposed mode**
3. **Why parallelism helps**
4. **Task dependency graph** — compact labeled relationships.
5. **Agent roles**
6. **Worktree/branch plan**
7. **File/owner allocation**
8. **Shared-owner reservations**
9. **Validation allocation** — including resource coordination.
10. **Integration order**
11. **Risks**
12. **Stop boundary**

After workers finish, report:

1. **Worker results**
2. **Conflicts/stale work**
3. **Integration decisions**
4. **Integrated validation needed** — distinguish completed checks from pending checks.
5. **What is accepted versus still pending**

Stop at the authorized boundary. Do not turn worker completion into permission for another phase, deployment, cleanup, or unrelated work.
