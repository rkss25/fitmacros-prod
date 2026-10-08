---
name: fitmacros-repository-delivery
description: Handle exceptional fitmacros packaging, archive/export, cleanup delivery, or recovery with evidence-backed source-of-truth integrity. This is not a normal development workflow and does not own normal session handoff.
---

# fitmacros repository delivery

Read, in order:

1. `docs/dev-rule/engineering-constitution.md`
2. `../fitmacros-development-alignment/SKILL.md`

This skill is for exceptional packaging, archive/export, recovery, or cleanup delivery.

It is not Workflow A or Workflow B.

It does **not** own normal session-to-session handoff. Use `../fitmacros-session-handoff/SKILL.md` for continuation prompts and next-agent context.

A ZIP, exported folder, recovery archive, StackBlitz workspace, or handoff artifact never supersedes a newer approved Git commit.

Repository-local StackBlitz synchronization and ZIP-packaging helper scripts are retired; exceptional packaging/recovery work must be explicit, non-destructive, and built from the verified current source of truth.

Deletion requires proof of deadness. Keep generated artifacts, caches, dependencies, build output, and generated native roots untracked.

Before exceptional delivery:

- verify current source of truth
- inspect the complete diff/status
- preserve newer/concurrent work
- run scope-appropriate validation
- classify external operations
- report unresolved evidence
- keep archives/recovery copies subordinate to the live repository

If the user also needs a next-session continuation prompt, invoke the session-handoff skill separately rather than duplicating handoff ownership here.
