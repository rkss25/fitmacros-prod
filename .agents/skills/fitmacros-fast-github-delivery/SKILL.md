---
name: fitmacros-fast-github-delivery
description: Fast path for isolated fitmacros implementation when GitHub is authoritative and the user wants ChatGPT to edit locally, publish one clean commit, and let Vercel deploy from GitHub. Use for ordinary web/Preview/UI work that does not require native tooling, Firebase deployment, or risky Git history operations.
---

# fitmacros fast GitHub delivery

Use this skill for the user-approved fast development path:

**GitHub source → local scratch working copy → local edits/validation → one clean GitHub commit → existing GitHub/Vercel deployment → verified full-repo ZIP.**

Follow root `AGENTS.md` and `docs/dev-rule/development-workflows.md`. This skill controls execution efficiency only; it does not weaken source-of-truth, architecture, validation, native, Firebase, migration, or no-regression rules.

## Fast-path rules

1. Resolve the current authoritative GitHub commit once at the start of the batch. Do not repeatedly re-fetch the same files during implementation.
2. Materialize or use one complete local scratch copy of that exact source state. Perform repo search, edits, asset work, and iterative validation locally.
3. Do **not** use the GitHub connector as an interactive file editor when a local working copy is available. GitHub connector/API writes are for the final reviewed publication step.
4. Keep changes narrow and shared-component-first. Run focused local source validators before publishing. Use dependency-backed/full build checks when available without turning a small UI change into a long environment-rebuild exercise.
5. When the user explicitly authorizes direct-to-`main` for an isolated scope, publish one atomic non-force commit to `main`. Otherwise use the branch/review flow required by the current instruction.
6. Do not create backup branches, tags, worktrees, or repeated ZIPs merely for reassurance. If the user requests a pre-change backup, create **one** verified full-repo ZIP and record the original commit SHA; Git history already preserves the commit rollback point.
7. Let the repository's existing GitHub → Vercel integration deploy the pushed commit. A disconnected Vercel plugin must not block this path. Verify deployment from GitHub commit status and use the Vercel plugin only when its authenticated scope is available.
8. Keep GitHub clean: no temporary branches for direct-main work, no partial file commits, no connector-generated intermediate commits, and no unrelated refactors.
9. After publication, verify that GitHub `main` points to the intended commit and that the changed paths match the locally reviewed files.
10. Produce the normal full-repository ZIP from the published/reviewed state for rollback/handoff, excluding transient dependency/build output under the established handoff rules.

## Stop and use another workflow when

- Xcode, Android Studio, real device/simulator, signing, or native runtime proof is required.
- Firebase/Firestore/Functions deployment is required.
- Git history/recovery/native ownership operations are involved.
- The local scratch source cannot be proven to match the authoritative GitHub base.
- The user explicitly chooses StackBlitz or a direct local coding agent instead.

Use `../fitmacros-git-native-safety/SKILL.md` for risky Git/native operations and `../fitmacros-validation-evidence/SKILL.md` for formal evidence gates.
