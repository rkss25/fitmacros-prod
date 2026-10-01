---
name: fitmacros-application-engineering
description: Build, change, or review fitmacros application behavior, UI, routing, state, and platform boundaries while preserving product contracts.
---

# fitmacros application engineering

Inspect the active owner and its callers before editing. Make the smallest complete behavior-preserving change in the shared owner; do not solve an ownership problem by duplicating business logic in a screen or platform variant.

Keep Brain calculations in `src/core/engine`, product rules in `src/domain`, persistence and privileged access behind data/Firebase/Functions boundaries, and web/native differences behind platform adapters or platform file resolution. Treat routes, saved data, authentication, billing, entitlement, consent, and ads policy as contracts.

For UI work, use shared primitives and tokens before adding local variants. Preserve accessible names, keyboard behavior, responsive layout, and web/PWA/native distinctions. UI should compose state and domain behavior rather than own it.

Validate the changed contract at the appropriate level: domain/state tests for rules, integration tests for persistence/navigation, and focused UI tests for meaningful user behavior. Do not rely on snapshots, class names, or geometry strings where an observable contract is available.
