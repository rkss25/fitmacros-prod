---
name: fitmacros-repository-delivery
description: Handle exceptional packaging, cleanup, recovery, or repository handoff for fitmacros with evidence-backed source-of-truth integrity. This is not a normal development workflow.
---

# fitmacros repository delivery

Read `docs/dev-rule/engineering-constitution.md` first.

This skill is for exceptional packaging, recovery, cleanup, or handoff. It is not Workflow A or Workflow B.

A ZIP, exported folder, recovery archive, or StackBlitz workspace never supersedes a newer approved Git commit. Repository-local StackBlitz synchronization and ZIP-packaging helper scripts are retired; exceptional handoff/recovery work must be explicit, non-destructive, and built from the verified current source of truth.

Deletion requires proof of deadness. Keep generated artifacts, caches, dependencies, build output, and generated native roots untracked.

Before exceptional handoff, inspect the complete diff, run scope-appropriate validation, classify external operations, and report unresolved evidence.
