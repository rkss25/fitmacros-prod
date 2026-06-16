# Public Landing / Sign In Phase 1 Hardening

**Date:** 2026-06-16  
**Scope:** Revamped Landing Page and Sign In Page audit follow-up  
**Branding:** `fitmacros`

## Verified source of truth

This note is based on the uploaded repository ZIP used for the public Landing Page and Sign In Page audit. The implementation was verified against the actual source files before changes were made.

## What Phase 1 changed

Phase 1 was intentionally limited to small, low-risk production-polish items found during the audit:

1. Premium section color semantics
   - The Premium section kept the approved dark photographic direction.
   - The later landing override no longer hardcodes the Premium title/body colors.
   - Premium title/body colors now resolve through the existing shared typography color tokens via `--landing-premium-title-color` and `--landing-premium-body-color`.
   - The Premium matte/scrim colors are now routed through section variables backed by the existing brand contrast token instead of loose fixed hex values.

2. Hero intrinsic image dimensions
   - The desktop Hero image attributes now match the actual active WebP dimensions.
   - The approved Hero assets were not regenerated or replaced.

3. Repository hygiene
   - Added a root `.gitignore` for generated folders and logs.
   - `.env`, `.env.*`, `functions/.env`, and `functions/.env.*` are intentionally not ignored so the project delivery rule remains intact.

4. Documentation/changelog hygiene
   - Added this hardening note to capture the verified Phase 1 scope and avoid losing the audit context.
   - Added a structured changelog entry for the Phase 1 audit follow-up.

## What Phase 1 deliberately did not change

- No Facebook sign-in implementation was added.
- No magic-link sign-in implementation was added.
- No Google sign-in behavior was changed.
- No authenticated screens were changed.
- No onboarding, billing, Firebase rules, simulator/engine, ads, analytics, food logging, or store behavior was changed.
- No Landing Hero, Workflow, or Premium image assets were replaced.

## Remaining planned work

The audit still treats Facebook sign-in and magic-link sign-in as a later auth phase because they require provider setup, Firebase Console/authorized-domain checks, Meta App configuration, redirect/domain validation, and broader auth-state handling. They should not be mixed into small public UI polish unless specifically approved.

Full-suite test cleanup remains outside this Phase 1 scope because the failures observed during audit were in Ads, Projection, and History areas rather than Landing or Sign In.
