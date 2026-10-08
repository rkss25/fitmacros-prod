---
name: fitmacros-application-engineering
description: Build, change, or review fitmacros application behavior, UI, routing, state, and platform boundaries while preserving product contracts and the repository realignments.
---

# fitmacros application engineering

Read, in order:

1. `docs/dev-rule/engineering-constitution.md`
2. `../fitmacros-development-alignment/SKILL.md`

Search before creating. Complete the ownership declaration from the development-alignment skill before introducing a new component, hook, state owner, platform capability, or reusable skeleton.

Identify the semantic responsibility and consumers, extend or compose the canonical owner when shared, and create a new owner only when genuinely different.

Reusable ownership is responsibility-based, not screen-based. Presentation differences should use shared skeletons, props, slots, variants, data, and composition rather than parallel screen-specific implementations.

Modernization is React Native first. Shared UI targets desktop web, mobile web/PWA, iOS, and Android by default. Platform-specific provider/browser/native mechanics belong behind platform capabilities rather than parallel feature implementations.

## Modernization Preview rule

For Modernization Preview, Preview implementation remains under `src/modernization-preview/**`.

Preview-local platform/interaction owners belong under:

- `src/modernization-preview/platform/**`
- `src/modernization-preview/interaction/**`

Do not import production `src/platform/**`, feature, runtime, store, domain, core, or shared implementation merely because it is convenient. Only explicitly classified host/static boundaries may cross the isolation boundary.

Production `src/platform/**` remains the canonical production platform layer; Preview-local platform ownership is intentionally isolated until production migration is explicitly authorized.

## Product boundaries

Keep Brain calculations in `src/core/engine`, product rules in `src/domain`, persistence and privileged access behind data/Firebase/Functions boundaries, and provider/platform differences behind the correct platform owner.

For UI work, use shared primitives/tokens and shared skeletons before local variants. UI composes state and semantic outputs rather than owning product logic.

When a shared owner is introduced or generalized, migrate the known equivalent consumers in the approved scope rather than leaving active parallel skeletons.

Validate observable contracts at the appropriate level and use real browser/device evidence for platform-sensitive work. Pending runtime evidence is not a source defect.
