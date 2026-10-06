---
name: fitmacros-architecture-quality
description: Assess or improve fitmacros architecture, ownership, test quality, and validation without changing product semantics unnecessarily.
---

# fitmacros architecture and quality

Read `docs/dev-rule/engineering-constitution.md` first.

Map responsibility before proposing a change: authoritative state, semantic/domain owner, persistence, platform capability, shared foundation, feature presentation, and screen composition.

Audit duplication semantically, not by filename. Prefer one canonical owner per reusable responsibility and a shared skeleton with configurable presentation.

Keep domain logic out of rendering, provider SDK/DOM/native mechanics behind platform capabilities, and privileged behavior in Functions. Preview fixtures may supply deterministic outputs, but rendering code must not become an alternate Brain, projection, entitlement, auth, or persistence owner.

Use risk-based QA across desktop web, mobile web/PWA, iOS, and Android. Distinguish source evidence from browser, device, provider, deployment, or store evidence.
