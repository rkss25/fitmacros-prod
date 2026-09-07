# Archived fitmacros changelog — 2026-07-14 Brain v2 phases 1–3

## 2026-07-14 — Brain v2 Phase 3 scenario regression suite

- Added a named Brain scenario catalog under `src/core/engine/scenarios/` covering 15 deterministic product-like coaching cases across engine recommendations, evidence, execution-vs-plan separation, Today guidance, Insights guidance, daily target snapshots, active program phases, and Projection realism.
- Added reusable scenario runner/assertion helpers so future Brain phases can protect selected recommendations, evidence IDs, blocked signals, execution basis, surface cards, and projection outputs before larger refactors.
- Updated Brain/Wiki documentation to record that scenario coverage is now the guardrail before Today decomposition, observed TDEE, durable memory, strategy, or Projection modularization. No UI, Firebase, billing, ads, native, formulas, Today decomposition, or Projection decomposition was included.

## 2026-07-14 — Brain v2 Phase 2 execution-vs-plan separation

- Added a shared execution state layer under `src/core/engine/execution/` that separates planned target averages, actual logged intake averages, reliability, deltas, and outcome readiness.
- Updated adaptive phase-energy interpretation to use actual logged intake only when execution reliability is sufficient, falling back to the planned target when logging coverage or logged-day volume is weak.
- Added additive behavior fields for logged-day calorie adherence, strict range calorie adherence, and execution reliability so missing logs reduce confidence instead of being silently treated as food failure.
- Updated Brain/Wiki documentation and engine tests for execution-aware adaptive analysis, low-coverage fallback, and cut/gain execution warnings. No UI redesign, Firebase, billing, ads, native, Today decomposition, or Projection decomposition was included.

## 2026-07-14 — Brain v2 Phase 1 evidence foundation

- Added shared Brain evidence primitives for deterministic signals, evidence records, data quality, decisions, and decision ledgers under `src/core/engine/evidence/`.
- Attached evidence IDs, signal IDs, data-quality metadata, confidence source, and decision metadata to adaptive recommendation candidates without changing existing recommendation payloads or UI behavior.
- Added focused engine tests for evidence construction, low-logging recommendation blocking, missing weight-trend confidence reduction, manual-target alignment evidence, and conflicting recommendation candidate resolution.
- Updated Brain/Wiki documentation to record that evidence metadata is now additive and engine-owned. No UI, Firebase, billing, ads, native, Today surface, or Projection behavior was changed.
