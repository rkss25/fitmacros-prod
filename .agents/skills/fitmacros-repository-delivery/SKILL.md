---
name: fitmacros-repository-delivery
description: Safely clean, validate, package, or hand off fitmacros repository changes with evidence-backed scope and source-of-truth integrity.
---

# fitmacros repository delivery

Treat the current checkout as authoritative. Preserve local work and inspect imports, scripts, configuration, tests, assets, runtime registration, and external contracts before deleting or changing repository material.

Deletion requires proof of deadness, not age, naming, or an absent direct import. Platform files, public assets, Firebase contracts, build configuration, generated-source rules, and dependencies may have indirect or external consumers. Keep generated artifacts, caches, dependency directories, and build output untracked.

Keep package commands resolvable and documentation truthful. Update `CHANGELOG.md`, `DELETIONS.md`, and active guidance when their scope changes; retain historical records as history rather than operational authority.

Before delivery, inspect the complete diff, run scope-appropriate validation, classify external deployment needs, and report changed files, checks, unresolved risks, and any evidence still required. Do not claim a deployment, provider action, native runtime result, or release outcome that was not observed.
