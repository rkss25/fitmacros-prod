---
name: fitmacros-engineering-orchestration
description: Coordinate fitmacros engineering work across agents when parallel investigation, implementation, or independent review is explicitly useful without creating canonical-owner conflicts.
---

# fitmacros engineering orchestration

Read, in order:

1. `docs/dev-rule/engineering-constitution.md`
2. `../fitmacros-development-alignment/SKILL.md`

Every worker must follow the same development-alignment rules as the lead.

Use parallel work only when it reduces elapsed time without creating shared-owner conflicts. Define each workstream's files, semantic responsibility, platform boundary, validation, and stop boundary before assigning it.

Keep shared configuration, routes, domain/state owners, platform capabilities, interaction owners, design primitives, and final integration with one lead.

Use isolated write work only for non-overlapping owners. Do not let separate workers:

- implement the same reusable skeleton under different names
- create competing platform capabilities
- independently redefine shared state/domain semantics
- create separate screen-specific versions of one canonical responsibility
- bypass Preview isolation

Workers must search before creating, make the ownership declaration, implement the smallest scoped change, run focused checks, and report evidence by class.

The lead resolves ownership conflicts, verifies that shared owners are actually consumed by relevant callers, runs cumulative validation, and owns final delivery.

Parallel investigation may be broader than parallel implementation. When ownership is unclear, investigate in parallel but centralize the actual shared-owner implementation.
