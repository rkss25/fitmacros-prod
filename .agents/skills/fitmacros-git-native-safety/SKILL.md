---
name: fitmacros-git-native-safety
description: Govern fitmacros branch/tag operations, recovery points, baseline commits, worktrees, migration branch setup, remote-ref verification, destructive Git operations, rollback preservation, and native-project deletion/regeneration or Expo CNG ownership transfer. Use whenever Git or native cleanup could compromise legacy recovery; includes read-only safety audits.
---

# fitmacros Git and native safety

Use `docs/dev-rule/development-workflows.md` for development mechanics. Do not introduce branches, tags, worktrees, clone procedures, recovery procedures, or routine sync commands merely because a workflow is active. Git/native safety machinery is justified only by a real synchronization/recovery/native-ownership requirement or a controlling migration gate. Prefer `npm run stackblitz:sync-status` for a non-destructive StackBlitz/GitHub check when synchronization is genuinely in question. `npm run stackblitz:hard-sync` is an explicitly destructive reset of StackBlitz to `origin/main`; never run it without the user's explicit intent.

Follow root `AGENTS.md`. Use sibling `../fitmacros-migration-control/SKILL.md` for controlling migration requirements/sequencing and `../fitmacros-validation-evidence/SKILL.md` for validation and evidence quality. This skill governs safe execution and recovery, not phase acceptance. Repository paths below are root-relative.

Phase 1B item 4 exception: on 2026-09-07 the user explicitly approved the checksum-pinned full legacy baseline archive plus additional retained full legacy backups as sufficient recovery protection for the CNG ownership transfer. The machine-readable record is `docs/migration/react-native/evidence/phase1b/native-ownership-backup-exception.json`. That completed checkpoint does not require future sessions to recreate or repair Git tags/branches unless new contradictory evidence appears.

## Resolve protected recovery state

The following historical refs may exist and remain protected if present. Resolve them only when a current task genuinely depends on them; do not create/repair them for the completed Phase 1B item 4 checkpoint:

- Immutable-by-project-policy tag: `refs/tags/pre-rn-migration-2026-09-03`.
- Legacy recovery branch: `refs/heads/legacy/react-vite-production`.
- Active migration branch: `refs/heads/migration/react-native-universal`.

Treat all three as protected project recovery references: never move or delete them automatically, force-update them, or rewrite history containing the recovery baseline. Explicitly authorized ordinary migration commits may advance the active branch within the controlling contract; do not interpret that as permission to reset/repoint it or mutate the baseline refs.

Record local and live origin resolutions separately, including peeled commits for annotated tags. Local existence or cached remote-tracking refs do not prove remote preservation. Missing, mismatched, or unverifiable required refs block dependent destructive work. Do not repair them automatically. GitHub server-enforced tag protection is additional hardening, not a controlling requirement unless the active plan/user explicitly requires it.

## Review Git operations before mutation

1. Inspect current branch, full HEAD, working-tree status, staged diff, untracked files, local refs, origin refs, remote URLs, and relevant ahead/behind state. Redact credentials if present in URLs. Inspect command support in the current Git environment.
2. Fetch/reconcile relevant remote state when network access permits and the task allows local ref updates. Avoid pruning or forced tag updates. For strictly read-only/no-ref-change audits, use live remote queries such as `git ls-remote` and report stale/unavailable tracking state; do not fetch against an explicit no-ref-mutation boundary. Network/authentication failures are environment blockers, not permission to bypass checks or use insecure credentials.
3. Identify exact refs/commits/files affected and ensure unrelated staged, unstaged, and untracked work will not be overwritten. Classify each action as read-only, reversible local mutation, remote mutation, or destructive/history-affecting. Fetch updates local tracking metadata; a nominal validation script can also mutate state.
4. Before destructive/history-affecting action, explain necessity, exact losses and affected refs/files, expected state, and a verified rollback path. Require explicit authorization for that specific action; general permission to migrate or clean up is insufficient. Existing explicit authorization for the same action need not be requested again.
5. Never casually use `git reset --hard`, `git clean -fd` / `-fdx`, `git checkout -- .`, `git restore .`, branch/tag deletion, force tag replacement, history rewrite, or rebase of protected migration/recovery history. Apply the preceding review and approval requirement if one is actually necessary; authorization cannot silently waive the controlling recovery contract. Force push requires explicit authorization for demonstrated necessity AND permission under that contract; protected recovery refs must not be force-updated.

## Isolate work and preserve rollback

Use isolated Git worktrees for historical commit/tag validation, legacy-versus-migration comparisons, independent parallel agents, risky experiments, and native validation needing clean sources. Inspect existing worktrees first, select an unambiguous task-specific path, bind it to the intended branch or resolved commit/tag, and verify HEAD after creation. Prefer detached worktrees for historical inspection; never reset the active checkout to a baseline. Preserve task scope: this instruction does not itself authorize spawning agents.

Parallel agents must not edit overlapping files across worktrees unless explicitly coordinated. Before removing a worktree, inspect its tracked, staged, untracked, and relevant ignored content, preserve required logs/evidence, and confirm removal is safe and authorized. Never remove one containing uncommitted work. Prune stale metadata only after verifying that it is actually stale and safe to remove.

## Guard native ownership transitions

Distinguish legacy committed Capacitor roots, isolated/generated Expo CNG projects, and any future master-plan-authorized Expo ownership state. Inspect tracked files, configuration, and applicable evidence rather than inferring ownership from directory names or Expo configuration.

Before deleting, replacing, regenerating, or transferring root `ios/` or `android/`:

1. Use migration-control to verify the exact controlling requirement authorizes the transition, required gates are proven, and the user's specific authorized scope permits the destructive action.
2. Verify the recovery evidence required by the active controlling decision. For the completed Phase 1B item 4 transfer, the explicit backup-recovery exception is the accepted evidence and no additional Git recovery ref is required. For any future task that explicitly requires Git refs, verify those refs locally/remotely before destructive work.
3. Verify a clean working tree except explicitly approved changes; identify and preserve those changes without silently stashing or discarding them.
4. Inspect `package.json` and the guarded repository script intended for the operation, including child commands, failure behavior, and output paths. Prefer that script over ad-hoc deletion; stop if its behavior exceeds authorization or its safety checks cannot be proven.
5. State exactly which paths should be deleted, added, modified, or remain untracked and which refs should remain unchanged. Provide the recovery procedure before execution.
6. After execution, inspect the complete resulting Git/native diff before any separately authorized commit. Stop immediately on unexpected native files or unrelated changes. Use validation-evidence for the required checks and record actual outcomes.

Never run `npx expo prebuild` directly over committed legacy native roots merely because Expo/CNG is configured. Isolated generation is not ownership transfer. For generated-project cleanup, prove the target is the intended disposable output, outside committed native roots, contains no unique work/evidence, and is within authorized cleanup scope before deletion.

## Verify remote mutations

For an authorized push or remote-ref creation, fetch first where appropriate and query the destination ref to detect an existing different object. Use explicit destination/refspecs and non-force operations; stop on conflicting destination state rather than overwriting it. Afterward query origin explicitly and compare expected ref objects/peeled commits. Command success alone does not prove preservation.

Do not alter production branch history, recovery refs, GitHub rules/settings, or remote configuration unless the task specifically requires it, authorization is clear, and the recovery contract permits it. Do not create such mutations as incidental hardening or authentication workarounds.

## Required task report

For every Git/native-safety task, report:

1. **Operation requested** — exact scope; read-only audit or mutation.
2. **Current checkout** — branch, full HEAD, and staged/unstaged/untracked dirty state.
3. **Recovery refs** — local and origin resolutions; missing/mismatched/unverified refs. Mark irrelevant checks not assessed, never imply verification.
4. **Risk classification** — per proposed action.
5. **Prerequisites** — controlling requirement, recovery proof, clean-state and tooling/network conditions as applicable.
6. **Exact proposed commands/actions** — concrete targets and effects, including script side effects.
7. **Expected resulting Git/native state** — refs, paths, and preserved work.
8. **Rollback/recovery path** — verified source and recovery procedure, or not applicable for read-only work.
9. **Authorization required** — identify missing specific authorization or cite existing authorization; do not infer destructive approval from general instructions.
10. **Final verification** — only after execution: actual refs/HEAD/status/diff, preserved recovery content, and validation/evidence results. Before execution mark this pending, never fabricate an outcome.

For read-only audits, report findings and stop before mutation. For authorized operations, stop at the requested boundary after final verification; do not add commits, pushes, cleanup, or subsequent migration steps without authorization.
