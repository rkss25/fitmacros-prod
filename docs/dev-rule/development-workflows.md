# fitmacros development workflows

Updated: 2026-09-07

This file is the **canonical definition** of how fitmacros development work is performed and handed off. Other repository docs and skills should reference this file instead of maintaining competing workflow copies.

These workflows describe **how work moves between the AI, StackBlitz, GitHub, the Mac, and direct coding agents**. They do not replace or weaken source-of-truth rules, migration sequencing, validation requirements, platform requirements, production-safety rules, Firebase rules, or no-regression requirements.

## Workflow selection

Use one of these exact names:

- `Workflow 1 — Online Repo`
- `Workflow 2 — Local Mac`
- `Workflow 3 — Direct Local Agent`

`Workflow 1 — Online Repo` is the normal/default fitmacros workflow at the current stage of development unless the user explicitly says they are working locally/native or through a direct local coding agent.

A workflow may change between sessions. Once the active workflow is clear, follow it automatically. Do not ask the user to explain the workflow again.

The workflow system itself must stay simple. Do not introduce branches, tags, worktrees, clone procedures, recovery procedures, manual packaging procedures, or repeated Git synchronization steps unless an actual task or verified repository problem requires them. If a controlling migration requirement already uses an existing branch or recovery reference, preserve that requirement, but do not create additional Git machinery merely because a workflow was selected.

The normal GitHub target is `main`. If a controlling migration requirement has already established another active branch, use that existing approved branch until the controlling migration plan permits returning to `main`. The workflow definitions do not create or redefine migration branches.

---

## Workflow 1 — Online Repo

Use this when the user is working through the StackBlitz project directly linked to GitHub and local/native tooling is not available.

### Flow

1. The user provides the AI with the latest available fitmacros repository state.
2. The AI inspects that state and makes the required changes to the repository.
3. The AI validates everything it reasonably can in its own environment.
4. The AI returns the **complete updated repository ZIP**, preserving repository structure and the established full-repo handoff contents.
5. The user replaces/deploys that updated repository in the StackBlitz project linked directly to GitHub.
6. The user reviews the result in StackBlitz.
7. The user commits and pushes from StackBlitz.
8. GitHub is updated directly by that StackBlitz commit/push.
9. Vercel deploys from the GitHub update according to the repository's current deployment configuration.

### Rules

- Commands requested from the user should be StackBlitz-compatible unless the task genuinely cannot be performed there.
- Do not assume access to the user's Mac, Xcode, Android Studio, iOS Simulator, Android Emulator, physical devices, or other local/native tooling.
- Firebase/Firestore deployment commands may use the established Cloud Shell/Firebase workflow when StackBlitz does not support them.
- Do not add Git synchronization steps when StackBlitz and GitHub are already in sync.
- Do not ask the user to package the authoritative full-repo handoff from StackBlitz. **The AI owns the full-repository delivery.**

### StackBlitz export limitation

A StackBlitz/GitHub project export can be useful for showing the latest tracked workspace state, but it is **not automatically equivalent to the fitmacros full-repository handoff**. StackBlitz exports may omit repo-owned files or directories that the established handoff must preserve, including native project assets, ignored/generated project assets intentionally retained by fitmacros, or environment/config files.

When the user supplies a StackBlitz export that is incomplete, the AI should reconcile the current StackBlitz/GitHub state with the last authoritative full-repository artifact already available to the AI, preserving newer current files while restoring required full-repo contents. Do not make the user reconstruct the complete ZIP manually.

---

## Workflow 2 — Local Mac

Use this when the user is working from the Mac and local/native tooling is available.

This workflow intentionally remains almost identical to Workflow 1. The difference is simply that local and native tooling can be used when the task requires it.

### Flow

1. The user provides the AI with the latest available fitmacros repository state.
2. The AI inspects that state and makes the required changes.
3. The AI validates everything it reasonably can in its own environment.
4. The AI returns the **complete updated repository ZIP**.
5. The user deploys/uses that repository on the Mac.
6. Local validation/testing may then use Expo, Xcode, Android Studio, simulators/emulators, physical devices, native builds, Prebuild/CNG, or other tooling that genuinely requires the Mac and is authorized by the active migration/release rules.
7. After review/testing, the user commits and pushes.
8. GitHub is updated.
9. Vercel deploys from GitHub according to the repository's current deployment configuration.
10. StackBlitz should then reflect the same GitHub state before later StackBlitz work continues.

### Rules

- Do not turn Workflow 2 into a different or more complicated Git process merely because a local machine is available.
- Do not require local/native commands when the task does not need them.
- Native validation claims require actual native-capable evidence; StackBlitz/web checks cannot substitute for Xcode/Android/physical-device evidence when the active gate requires it.
- Workflows 1 and 2 both use the full updated repository ZIP as the AI implementation handoff.

---

## Workflow 3 — Direct Local Agent

Use this **only when the user explicitly chooses Codex, Claude, or another coding agent that directly modifies the actual local fitmacros repository**.

This is not the default fitmacros workflow at the current stage of development.

### Flow

1. Start with the local repository synchronized with the intended GitHub source state.
2. The direct local coding agent modifies that actual local repository directly.
3. The user reviews and tests the changes locally.
4. The user commits and pushes the changes.
5. GitHub is updated.
6. Vercel deploys from GitHub according to the repository's current deployment configuration.
7. StackBlitz/GitHub synchronization is checked immediately so StackBlitz does not continue from a stale workspace.

### Rules

- Do not infer Workflow 3 merely because the user is on a Mac. The user must explicitly choose direct local-agent work.
- Do not pretend a ZIP-based AI handoff occurred when the coding agent modified the real local working tree directly.
- After Workflow 3, run the StackBlitz sync-status check before resuming StackBlitz work.
- If StackBlitz is stale, resolve that actual sync problem before continuing. Do not add extra Git/recovery machinery when it is already in sync.

---

## StackBlitz synchronization helpers

These commands exist so the user does not need to remember raw Git commands.

### Safe status check

```bash
npm run stackblitz:sync-status
```

This command is non-destructive. It refreshes `origin`, reports the current branch, local HEAD, `origin/main`, and working-tree state, and reports whether the current StackBlitz checkout matches GitHub `origin/main`. It does not reset, checkout, delete, commit, or push anything.

Use it when synchronization is genuinely in question, especially after Workflow 3. Do not make it a ritual step when StackBlitz/GitHub are already known to be synchronized.

### Destructive hard sync

```bash
npm run stackblitz:hard-sync
```

**This command is destructive and must be used only when the user explicitly wants the current StackBlitz workspace replaced by GitHub `origin/main`.**

Its contract is:

- GitHub `origin/main` wins.
- Tracked working-tree modifications are discarded.
- Git-visible untracked files/directories are removed.
- The checkout is moved to local `main` and reset to `origin/main`.
- Ignored dependency/build/runtime files are not treated as source and are not required to be deleted merely to synchronize Git source.
- The command does not commit, push, create recovery branches, create tags, or rewrite `origin/main`.

Do not run `stackblitz:hard-sync` during intentional work on another approved branch unless the user explicitly wants to abandon that workspace and return StackBlitz to GitHub `main`.

The helper deliberately does not use `git restore`; StackBlitz has previously rejected that command.

---

## Full-repository handoff contract

For Workflows 1 and 2, every AI implementation delivery must return a **full updated repository ZIP**, not only changed files, snippets, patches, or instructions to hunt for edits.

Preserve the established fitmacros repository structure and required repo-owned assets/configuration. Exclude only established transient/heavy artifacts according to the handoff-delivery rules. A partial StackBlitz export does not weaken this requirement.

For Workflow 3, the direct local agent is editing the authoritative local working tree, so a ZIP handoff is not automatically required unless the user explicitly asks for one.

## Relationship to other fitmacros rules

Workflow selection controls development mechanics only. Continue to follow all applicable:

- source-of-truth rules;
- Universal React Native migration phase/gate sequencing;
- architecture and ownership boundaries;
- hardening and validation requirements;
- Web/PWA/iOS/Android support requirements;
- Firebase/Firestore production-safety rules;
- billing/ads/consent/security requirements;
- no-regression and no-unrelated-refactor rules;
- handoff and deployment requirements.

When a workflow instruction and a controlling implementation/migration requirement appear to conflict, preserve the controlling implementation requirement and use the simplest workflow-compatible execution that satisfies it. Do not silently weaken the requirement and do not invent extra Git complexity as a substitute.
