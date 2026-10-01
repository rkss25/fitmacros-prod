---
name: fitmacros-architecture-quality
description: Assess or improve fitmacros architecture, test quality, and validation without changing product semantics unnecessarily.
---

# fitmacros architecture and quality

Map responsibility before proposing a change: identify the authoritative state, data, configuration, platform, and UI owner; trace dependency direction; and distinguish a shared contract from a platform-specific implementation.

Prefer one clear owner per concern. Keep domain logic out of rendering, provider SDKs behind boundaries, and privileged behavior in Functions. Preserve existing contracts unless an explicit product change authorizes a redesign.

Use risk-based QA. Keep behavior, contract, security, persistence, retry/write-safety, state-transition, navigation, PWA, and public-flow coverage. Consolidate duplicate tests and retire implementation-detail or obsolete-product tests only when equivalent meaningful protection exists. Diagnose test-harness failures separately from application failures.

Run focused checks while iterating, then typecheck, relevant test suites, builds, and repository validators. Record what was actually run and distinguish source evidence from device, provider, deployment, or store evidence.
