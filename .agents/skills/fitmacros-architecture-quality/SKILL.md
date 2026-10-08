---
name: fitmacros-architecture-quality
description: Assess or improve fitmacros architecture, canonical ownership, Preview isolation, test quality, and validation without changing product semantics unnecessarily.
---

# fitmacros architecture and quality

Read, in order:

1. `docs/dev-rule/engineering-constitution.md`
2. `../fitmacros-development-alignment/SKILL.md`

Map responsibility before proposing a change: authoritative state, semantic/domain owner, persistence, platform capability, shared foundation, interaction owner, feature presentation, and screen composition.

Audit duplication semantically, not by filename.

## Required realignment audit

For architecture/quality work, explicitly inspect for:

- duplicate semantic ownership under different names
- screen-named owners that actually represent reusable responsibilities
- parallel skeletons whose only difference is presentation
- “shared” components that exist but relevant consumers do not actually use
- screen-local keyboard/modal/camera/platform mechanics where a shared owner should exist
- Preview imports from production implementation roots
- UI-owned domain/Brain/auth/billing/persistence semantics
- platform variants that are actually feature/screen forks rather than platform differences
- stale compatibility paths left active beside the canonical owner
- validators/docs that still enforce retired architecture

Prefer one canonical owner per reusable responsibility and a shared skeleton with configurable presentation.

Keep domain logic out of rendering, provider SDK/DOM/native mechanics behind the correct platform capabilities, and privileged behavior in Functions. Preview fixtures may supply deterministic outputs, but rendering code must not become an alternate Brain, projection, entitlement, auth, or persistence owner.

For Modernization Preview, verify Preview-local ownership under `src/modernization-preview/**` and deny production implementation coupling unless explicitly classified as an allowed host/static boundary.

Use risk-based QA across desktop web, mobile web/PWA, iOS, and Android. Distinguish source evidence from browser, device, provider, deployment, or store evidence.

Do not classify pending runtime/device evidence as an architecture defect unless the source itself is actually wrong.
