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

Use this for ordinary fitmacros development when GitHub is the authoritative remote and the work does not require native-only tooling. The preferred fast path is **GitHub → one local scratch working copy → local implementation/validation → one clean GitHub publication → Vercel through the existing Git integration**. StackBlitz remains available as a fallback/review surface, not a mandatory implementation hop.

### Preferred fast path

1. Resolve the current authoritative GitHub `main` commit once at the start of the batch.
2. Create/use one complete local scratch copy of that exact source. Do repository search, edits, asset preparation, and iterative validation there.
3. Avoid file-by-file GitHub connector round-trips during implementation. GitHub should normally be touched again only when the locally reviewed batch is ready to publish.
4. Run focused local validators and any practical dependency-backed checks available in the environment. Do not turn a narrow UI change into a long environment-rebuild exercise when the required dependencies are intentionally absent.
5. If the user has explicitly authorized direct-to-`main` for the isolated scope, publish one atomic non-force commit to `main`. Otherwise use the user-approved branch/review path.
6. The existing GitHub → Vercel integration deploys from the published commit. Verify deployment status from the commit/Vercel integration; a disconnected Vercel plugin does not block the Git integration.
7. Return the **complete updated repository ZIP** from the published/reviewed state for rollback and continuity.

### Backup rule

When the user explicitly asks for a pre-change backup, create **one** verified full-repository ZIP and record the original GitHub commit SHA before implementation. Do not create redundant backup branches/tags/worktrees or repeated backups unless there is a demonstrated recovery requirement. Git history already preserves the original commit rollback point.

### GitHub cleanliness

- Prefer one clean commit for one isolated implementation batch.
- Do not publish connector-generated intermediate commits or temporary files.
- Do not create temporary branches when the user has explicitly authorized direct-main isolated development.
- Do not force push or rewrite history.
- Verify `main` and the intended changed paths after publication.

### StackBlitz fallback

Use StackBlitz when the user explicitly chooses it, when GitHub publication is unavailable, or when StackBlitz itself is the required review/runtime surface. In that case the existing StackBlitz/GitHub flow still applies, but do not route work through StackBlitz merely by habit when the local-scratch GitHub fast path is available.

### Rules

- Commands requested from the user should be StackBlitz-compatible only when the active task actually uses StackBlitz.
- Firebase/Firestore deployment commands continue to use the established Cloud Shell/Firebase workflow when required.
- Do not assume access to Xcode, Android Studio, simulators/emulators, physical devices, or native signing merely because Workflow 1 is active.
- The AI owns the full-repository delivery; the user should not have to reconstruct or manually package the authoritative handoff.
- Use `.agents/skills/fitmacros-fast-github-delivery/SKILL.md` for the fast path and Git/native safety rules for exceptional risky operations.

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
