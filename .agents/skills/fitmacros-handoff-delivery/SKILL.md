---
name: fitmacros-handoff-delivery
description: Deliver fitmacros implementations, package approved changes as full repository ZIPs, verify artifacts, inventory changed files, and prepare continuation prompts for the next AI/development session. Use for substantial implementation handoffs, delivery verification, or source-of-truth continuity; this is not a coding skill and does not authorize commits, pushes, deployment, or further implementation.
---

# fitmacros handoff and delivery

Use `docs/dev-rule/development-workflows.md` as the canonical workflow definition. Workflow 1 (Online Repo) and Workflow 2 (Local Mac) require the AI to return the complete updated repository ZIP. Workflow 3 (Direct Local Agent) does not fabricate a ZIP handoff when the agent edited the actual local repo directly. A StackBlitz export may be partial; when reconciling one, preserve current/newer files and restore required full-repo contents from the latest authoritative full-repo artifact rather than treating the partial export as a complete handoff. Do not duplicate the three workflow definitions in this skill.

Follow root `AGENTS.md` and `docs/dev-rule/development-session-rules.md`. Read applicable sibling skills at `../<name>/SKILL.md`: `fitmacros-validation-evidence` for proof, `fitmacros-migration-control` for phase truth, and `fitmacros-git-native-safety` for Git/recovery. Refer to `fitmacros-expo-native`, `fitmacros-agent-orchestration`, and `fitmacros-public-marketing` only where their specialty affects the handoff. Do not duplicate their workflows. Repository paths below are root-relative.

## Establish the exact source state

The delivered repository containing the latest approved implementation becomes the next session's initial code source of truth. Within a session, current code is the initial truth and approved changes become ongoing truth. Deliver those changes; never package an older checkout over newer approved work or tell the next AI to reconstruct implementation from memory. A continuation prompt supplies context, never authority over actual code.

Before packaging, identify the repository root and, **when portable `.git` metadata is actually present**, the current branch/full HEAD, staged and unstaged changes, untracked files, and intentional uncommitted work. A full-repo ZIP may intentionally omit Git metadata; in that case do not invent branch/HEAD or require Git reconstruction merely for handoff. Inventory modified, added, deleted, and intentionally retained generated source files, including docs, tests, configuration, and native files where applicable. Distinguish implementation, evidence/docs, development tooling, and unrelated pre-existing dirty state. Identify approved changes and unrelated/unapproved local changes explicitly. Do not silently discard/exclude approved work or claim unrelated changes as implementation.

If the intended source state or treatment of unrelated changes is ambiguous, stop and resolve it before creating an authoritative artifact. State whether delivery represents committed HEAD, HEAD plus approved working-tree changes, or another explicitly defined state. Approved uncommitted work is valid delivery input; do not require commit/push merely to package. Never claim clean, committed, pushed, or deployed state without verification.

## Choose contents and handle sensitive files

Prefer a **FULL UPDATED REPOSITORY ZIP**, preserving repository structure, unless the user requests another format. Patches, diff-only/affected-files archives, snippets, insertion instructions, and pseudocode are not equivalent delivery.

Inspect existing repository packaging tooling through `package.json` and its helper scripts before using it; verify inclusion/exclusion behavior and side effects rather than assuming it matches this contract. Do not add a helper when equivalent tooling exists.

Default exclusions: `node_modules/`, `dist/`, non-authoritative transient build caches/output, temporary validation/Codex worktrees, temporary execution-only logs, dependency caches, editor/system junk, unrelated parent directories/other repositories, and local machine credentials. Distinguish generated source intentionally retained from disposable output. Avoid including the output ZIP itself. Report exact intentional exclusions.

Do not automatically exclude hidden files, `.git/`, `.env`, `.env.*`, `functions/.env`, or `functions/.env.*`; the established delivery workflow may require them. Inspect sensitive files locally when possible to determine whether they contain real secrets, without printing values to chat/logs/prompts. Establish the user-approved destination/context. Preserve explicit secret-handling instructions. If including project-required files could expose credentials in an external/shared context, stop and flag the specific risk for resolution rather than silently removing files or exposing them. File-presence/hash evidence may be reported without contents. Apply the same care to credentials in Git metadata or remote URLs.

If `.git` is a worktree pointer or depends on external common/object storage, do not claim a copied pointer preserves repository history. Inspect portability via git-native-safety, identify a permitted self-contained delivery method, or report the unresolved limitation without altering refs/history or pulling unrelated parent content into the archive.

## Create and verify the artifact

1. Confirm intended branch/HEAD, approved dirty-state inventory, exclusions, and absence of accidental temporary worktrees/build outputs. Keep the source stable during packaging; check afterward for concurrent changes that could invalidate the snapshot.
2. Create the archive from the intended repository root with relative paths and preserved structure, using inspected tooling. Use a distinguishable name such as `fitmacros_<scope>_<yyyy-mm-dd>_full_repo.zip` or the established convention. Do not label it final, production-ready, or complete unless proven.
3. Verify existence, byte size, and SHA-256. Open/read the ZIP and test archive integrity; compression exit success alone is insufficient.
4. List contents at a high level. Verify expected root files/directories, all critical changed/added source files, intentionally retained hidden files, and absence of excluded heavy/transient or unrelated directories. Check deleted files are absent. Compare critical archived file contents/hashes to the intended source, not just entry names.
5. Record artifact path/name, source state, integrity results, hash, size, and intentional exclusions. Provide a usable file link/download when supported; do not invent a hosted URL or claim upload/deployment occurred.

If ZIP creation or delivery genuinely fails, explain why and provide complete updated contents of every affected file, never fragments or insertion-point instructions. Do not omit changed files or choose snippets for brevity. Explicitly list deletions. For binary or sensitive files that cannot safely be rendered, identify the limitation and provide a safe full-file artifact when possible; never print secrets or pretend textual fallback is complete when it is not. Report any unresolved delivery blocker.

## Link evidence and durable records

Use validation-evidence to summarize checks run, passes, failures, blocked checks, current versus historical evidence, platform coverage, and unverified behavior. Do not rerun expensive checks solely for packaging when current applicable evidence remains valid; formal migration acceptance still requires its current gates. Carry unresolved items forward explicitly, including native validation and deployment not performed.

For accepted implementation where project rules require durable updates, verify relevant docs and `CHANGELOG.md` reflect actual accepted state and reference them in the handoff. Do not rewrite docs solely for a handoff without authorization. Report missing authorized records as pending; never mark a phase complete for presentation convenience. Use migration-control for phase decisions.

## Implementation handoff response

Use these four top-level sections for implementation handoffs. Describe actual completed work, not an invented retrospective plan:

### SECTION 1 — Current verified status

Explain current behavior, what was verified, applicable migration/report status, implemented versus pending work, apparent rollback (if any), architectural inconsistencies, and useful branch/HEAD context.

### SECTION 2 — Minimal safe implementation plan

State the verified root cause (or explicitly unknown/not applicable), actual executed change or remaining plan, architectural owner, smallest safe scope, affected files, and risks/assumptions.

### SECTION 3 — Delivery

Provide full repository ZIP path/name/link, SHA-256, byte size, source-state description, integrity/validation status, and exclusions. Use the complete-file fallback only for genuine ZIP failure and explain the failure.

### SECTION 4 — Change explanation

Give file-by-file changes and reasons, integration with existing architecture, actual validation, unrelated-area change verification, and remaining blockers/pending work. Do not claim successful validation beyond the evidence.

## Prepare a continuation prompt when requested

Keep it concise and repository-led. Include:

1. **Project:** fitmacros.
2. **Source of truth:** attached/latest delivered repository first; approved subsequent changes become ongoing truth; no reconstruction from older assumptions or ZIPs.
3. **Mandatory instructions:** read root `AGENTS.md`, applicable repository-local skills, and `docs/dev-rule/development-session-rules.md`; inspect actual code before claims.
4. **Migration authority, when applicable:** original Universal React Native Migration Master Plan controls sequencing; repo docs operationalize but cannot redefine it; establish exact active phase/requirement from evidence; no automatic advancement.
5. **Verified current state:** branch/full HEAD, approved dirty-state inclusion, completed/accepted versus pending work, blockers, and relevant recovery refs. Resolve refs rather than treating old commit claims as permanent truth.
6. **Exact next authorized objective:** if none is authorized, say so and stop at inspection/requesting scope rather than inventing work.
7. **Explicit stop boundary.**
8. **Required validation:** including outstanding native/platform checks and provenance limits.
9. **Delivery expectations.**
10. **Latest full-repository artifact reference:** path/link, identifying name/hash, and any delivery limitation.

Make the next session verify current code before reimplementing features, assuming omissions/rollback, or carrying old audit findings forward. Do not instruct it to trust the prompt over the repository, skip a phase, use stale successful validation as current proof, or claim deployment that did not occur.

## Required substantial handoff report

Cover these items within the four sections for implementation delivery, or as a compact report for other substantial handoff tasks:

1. **Delivery objective**
2. **Repository source state**
3. **Branch / HEAD**
4. **Dirty-state summary**
5. **Approved changes included**
6. **Validation/evidence state**
7. **Artifact created**
8. **Artifact SHA-256**
9. **Packaging exclusions**
10. **Integrity verification**
11. **Documentation state**
12. **Pending/blocking items**
13. **Continuation prompt status**
14. **Stop boundary**

Mark inapplicable, pending, or failed items explicitly. Handoff preparation does not authorize further implementation, packaging when only a prompt was requested, Git publication, or another migration phase. Stop at the requested delivery boundary.
