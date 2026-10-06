---
name: fitmacros-repository-delivery
description: Handle exceptional packaging, cleanup, recovery, or repository handoff for fitmacros with evidence-backed source-of-truth integrity. This is not a normal development workflow.
---

# fitmacros repository delivery

Read `docs/dev-rule/engineering-constitution.md` first.

This skill is for exceptional packaging, recovery, cleanup, or handoff. It is not Workflow A or Workflow B.

A ZIP, StackBlitz copy, exported folder, or recovery archive never supersedes a newer approved Git commit. Existing StackBlitz and ZIP helpers may remain until later dependency/deadness review, but they are not normal implementation mechanics and must not overwrite valid local work.

Deletion requires proof of deadness. Keep generated artifacts, caches, dependencies, build output, and generated native roots untracked.

Before exceptional handoff, inspect the complete diff, run scope-appropriate validation, classify external operations, and report unresolved evidence.
