---
name: fitmacros-engineering-orchestration
description: Coordinate fitmacros engineering work across agents when parallel investigation, implementation, or independent review is explicitly useful.
---

# fitmacros engineering orchestration

Read `docs/dev-rule/engineering-constitution.md` first. Parallel work must preserve the same ownership and workflow rules as single-agent work.

Use parallel work only when it reduces elapsed time without creating shared-owner conflicts. Define each workstream's files, semantic responsibility, platform boundary, validation, and stop boundary before assigning it.

Keep shared configuration, routes, domain/state owners, platform capabilities, design primitives, and final integration with one lead. Use isolated write work only for non-overlapping owners. Do not let separate workers implement the same reusable skeleton or platform capability under different names.

Workers search before creating, make the smallest scoped change, run focused checks, and report evidence. The lead resolves ownership conflicts, runs cumulative validation, and owns final delivery.
