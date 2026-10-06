---
name: fitmacros-application-engineering
description: Build, change, or review fitmacros application behavior, UI, routing, state, and platform boundaries while preserving product contracts.
---

# fitmacros application engineering

Read `docs/dev-rule/engineering-constitution.md` first.

Search before creating. Identify the semantic responsibility and consumers, extend or compose the canonical owner when shared, and create a new owner only when genuinely different.

Modernization is React Native first. Shared UI targets desktop web, mobile web/PWA, iOS, and Android by default. Platform-specific provider/browser/native mechanics belong behind platform capabilities rather than parallel feature implementations.

Keep Brain calculations in `src/core/engine`, product rules in `src/domain`, persistence and privileged access behind data/Firebase/Functions boundaries, and provider/platform differences behind `src/platform`.

For UI work, use shared primitives/tokens and shared skeletons before local variants. Prefer slots, variants, and data for presentation differences. UI composes state and semantic outputs rather than owning product logic.

Validate observable contracts at the appropriate level and use real browser/device evidence for platform-sensitive work.
