---
name: github-connected-local-delivery
description: Workflow B for fitmacros. Safely implement approved changes in a real local GitHub-connected checkout, preserve valid local work, validate locally, create one coherent commit, recheck the remote, and push without destructive history rewriting.
---

# Workflow B — Codex Local GitHub-Connected Repo

Read `docs/dev-rule/engineering-constitution.md` and `../fitmacros-incremental-delivery/SKILL.md` first.

Use this workflow when the coding agent operates in the user's real local Git checkout.

## Non-negotiable rules

- Inspect branch, working tree, local HEAD, remote configuration, and live `origin/main` before editing.
- Preserve valid tracked and untracked local work.
- Never use `git reset --hard`, destructive clean commands, force-push, or history rewriting as a normal workflow step.
- Do not automatically discard, stash, rebase, merge, or overwrite user work.
- Do not assume local `main` equals GitHub `main`; fetch and verify.
- One approved delivery should normally become one coherent commit.

## Safe transaction

1. Inspect repository root, branch, status, local HEAD, and live `origin/main` after `git fetch origin`.
2. Fast-forward local `main` only when safe and without touching valid local work.
3. If histories diverge, preserve both sets of valid work; do not force/reset/rewrite history.
4. Search for the semantic responsibility and callers; identify the canonical owner and protected areas.
5. Implement the smallest complete change.
6. Run governance/architecture checks plus typecheck/tests/build/device checks required by risk.
7. Inspect full status/diff and exclude unrelated work, generated output, dependency churn, and secrets.
8. Create one coherent commit containing only approved changes.
9. **Recheck GitHub before push**. If remote `main` moved, do not force-push.
10. Use a **normal non-force push** only when safe, then verify live `origin/main`.

Source validation does not prove browser/device/deployment/provider/store behavior.
