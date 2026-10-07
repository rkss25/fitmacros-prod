# fitmacros engineering constitution

This is the canonical engineering policy for fitmacros implementation work. Focused skills and workflow documents may add execution detail, but they must not contradict this file.

## Product direction

Modernization Preview is the current development priority and intended future presentation architecture.

Modernization is **React Native first**. Shared presentation must be designed for desktop web, mobile web / installed PWA, iOS, and Android by default. Platform-specific implementation is appropriate only where capability or operating-system behavior genuinely differs.

React Native-first architecture does not authorize production UI migration, native release, store submission, Firebase deployment, or provider-console changes. Those remain separately authorized operations with their own evidence gates.

Historical React Native migration phases, ledgers, evidence gates, migration validators, Maestro flows, and migration-specific helper machinery are retired and must not be restored as current authority.

## Ownership method

Before creating a new implementation:

1. **Search** the current repository for the semantic responsibility and its consumers.
2. **Identify the canonical owner** for the behavior, state, geometry, semantic output, or platform capability.
3. **Extend or compose** that owner when the responsibility is the same.
4. **Create a new owner only when the responsibility is genuinely different.**

Audit duplication semantically, not by filename. Each reusable responsibility should have one canonical owner. Prefer a shared skeleton with configurable slots, variants, data, and presentation over parallel implementations.

## Layering rules

Prefer changes in this order:

1. shared tokens, primitives, motion, surfaces, and controls
2. shared components, layout, and navigation owners
3. feature presentation and view-model composition
4. domain, data, runtime, store, or platform owner
5. screen-specific code only when truly screen-specific

UI consumes product/domain semantics; UI must not invent Brain scoring, guidance, projection, entitlement, billing, persistence, authentication, or other business rules.

Provider SDKs, browser DOM APIs, MediaStream, device permissions, native modules, and other platform mechanics belong behind platform capability boundaries when they are not presentation responsibilities.

Preview may use deterministic mock data, but mocks should imitate canonical view-model/domain output contracts rather than teach rendering components to own business semantics.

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

Xcode, Android Studio, Firebase Cloud Shell, provider consoles, device labs, StackBlitz, exceptional ZIP packaging, and recovery copies are not additional normal development workflows. Repository-local StackBlitz sync and ZIP-packaging helper scripts are retired.

## Git safety

Normal development must not use force-push, destructive reset, history rewriting, or automatic discard of valid local/concurrent work.
