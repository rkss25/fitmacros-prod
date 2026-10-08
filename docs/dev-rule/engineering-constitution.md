# fitmacros engineering constitution

This is the canonical engineering policy for fitmacros implementation work. Focused skills and workflow documents may add execution detail, but they must not contradict this file.

## Product direction

Modernization Preview is the current development priority and intended future presentation architecture.

Modernization is **React Native first**. Shared presentation must be designed for desktop web, mobile web / installed PWA, iOS, and Android by default. Platform-specific implementation is appropriate only where capability or operating-system behavior genuinely differs.

React Native-first architecture does not authorize production UI migration, native release, store submission, Firebase deployment, or provider-console changes. Those remain separately authorized operations with their own evidence gates.

Historical React Native migration phases, ledgers, evidence gates, migration validators, Maestro flows, and migration-specific helper machinery are retired and must not be restored as current authority.

## Permanent realignment invariants

The following rules are permanent unless the user explicitly changes the architecture:

1. **Canonical ownership is responsibility-based, never screen-based.** A reusable owner is named and located for the responsibility it owns, not for the first screen that happened to need it.
2. **Shared means consumed.** Creating a shared component while knowingly leaving equivalent parallel implementations in the approved scope does not satisfy shared ownership. Migrate relevant consumers to the canonical owner when the responsibility is the same.
3. **Presentation differences do not justify duplicate skeletons.** Prefer props, slots, variants, data, and composition when structure/behavior is shared.
4. **Modernization Preview owns its implementation locally.** Preview implementation belongs under `src/modernization-preview/**` unless an explicitly classified host/static boundary is required. Production implementation may be studied, but must not be imported merely for convenience.
5. **Platform variants represent platform differences, not screen differences.** Shared contracts remain singular even when `.web` / `.native` implementations differ.
6. **Handoff is context, not source authority.** Every new session reconciles handoff state against the live repository before acting. Newer valid repository work always wins over a stale handoff.
7. **Evidence classes stay separate.** Source checks, tests, build, deployment, browser/PWA, native/device, provider, and store evidence must never be collapsed into one generic “validated” claim.

## Ownership method

Before creating a new implementation:

1. **Search** the current repository for the semantic responsibility and its consumers.
2. **Identify the canonical owner** for the behavior, state, geometry, semantic output, or platform capability.
3. **Inspect relevant consumers** and any parallel implementations.
4. **Extend or compose** the canonical owner when the responsibility is the same.
5. **Create a new owner only when the responsibility is genuinely different.**
6. **Migrate known equivalent consumers in the approved scope** instead of leaving a new shared owner beside active duplicates.

Audit duplication semantically, not by filename. Each reusable responsibility should have one canonical owner. Prefer a shared skeleton with configurable slots, variants, data, and presentation over parallel implementations.

A component is not genuinely shared merely because it lives in a shared folder.

## Layering rules

Prefer changes in this order:

1. shared tokens, primitives, motion, surfaces, and controls
2. shared components, layout, navigation, and interaction owners
3. feature presentation and view-model composition
4. domain, data, runtime, store, or platform owner
5. screen-specific code only when truly screen-specific

UI consumes product/domain semantics; UI must not invent Brain scoring, guidance, projection, entitlement, billing, persistence, authentication, or other business rules.

Provider SDKs, browser DOM APIs, MediaStream, device permissions, native modules, and other platform mechanics belong behind platform capability boundaries when they are not presentation responsibilities.

Preview may use deterministic mock data, but mocks should imitate canonical view-model/domain output contracts rather than teach rendering components to own business semantics.

## Modernization Preview isolation

Preview implementation roots are owned under `src/modernization-preview/**`, including Preview-local foundation, components, screens, state, view-models, assisted behavior, navigation, platform capabilities, interaction owners, and content.

Preview implementation imports from production implementation roots such as `src/components/**`, `src/features/**`, `src/platform/**`, `src/runtime/**`, `src/stores/**`, `src/domain/**`, and `src/core/**` are denied by default unless the dependency is explicitly classified as an allowed host/static boundary.

Application-host responsibilities and approved shared static assets are not permission for Preview feature code to consume production implementation.

When production migration is eventually authorized, migrate approved shared skeletons deliberately screen-by-screen. Do not dissolve Preview isolation early as a shortcut.

## Cross-platform behavior

Every shared implementation must consider desktop web, mobile web/PWA, iOS, and Android unless the approved scope explicitly excludes a target.

Source parity is not runtime parity. Geometry-sensitive, provider-sensitive, camera, keyboard, safe-area, media, and device work requires proportionate browser/device evidence.

Generated `ios/` and `android/` roots remain build output under Expo/CNG, not repository source.

## Incremental change discipline

- Make the smallest complete change that fixes the approved root cause.
- Prefer the shared owner before caller patches.
- Do not mix unrelated cleanup, redesign, refactoring, or product changes.
- Preserve approved behavior unless explicitly changed.
- Prove deadness before deletion.
- Do not create duplicate compatibility paths merely to avoid migrating real callers.
- Touched UI scope must not introduce accessibility regressions, console warnings, or avoidable runtime noise.

## Agent governance

Before development, audit, refactor, or bug-fix work, read:

1. this constitution
2. `.agents/skills/fitmacros-development-alignment/SKILL.md`
3. the task-specific skill(s) routed by `AGENTS.md`
4. exactly one normal delivery workflow when implementation is authorized

The development-alignment skill operationalizes the permanent realignment invariants. Focused skills must defer to it rather than restating a conflicting ownership model.

When continuity to another agent/session is needed, use `.agents/skills/fitmacros-session-handoff/SKILL.md`. A handoff does not replace repository verification.

## Evidence

Source validation proves source state only. It does not prove browser/PWA runtime behavior, iOS/Android behavior, Firebase deployment, provider-console state, store readiness, or production release success.

## Normal development workflows

There are exactly **two normal development workflows**:

### Workflow A — ChatGPT Direct GitHub

Use `.agents/skills/github-direct-main-delivery/SKILL.md`:

live `main` -> detached candidate -> validation -> final concurrency check -> one non-force fast-forward of `main`.

### Workflow B — Codex Local GitHub-Connected Repo

Use `.agents/skills/github-connected-local-delivery/SKILL.md`:

inspect local status and live GitHub -> preserve valid local work -> implement and validate -> create one coherent commit -> re-check remote -> push safely without destructive history rewriting.

Session handoff, Xcode, Android Studio, Firebase Cloud Shell, provider consoles, device labs, StackBlitz, exceptional ZIP packaging, and recovery copies are not additional normal development workflows.

## Git safety

Normal development must not use force-push, destructive reset, history rewriting, or automatic discard of valid local/concurrent work.
