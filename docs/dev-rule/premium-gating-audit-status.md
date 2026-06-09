# Premium gating audit status

Status date: 2026-06-08

## Source of truth

This document reflects the current uploaded repo after the first approved premium hardening slice. The repo remains the source of truth for implementation details.

## Implemented in this slice

- Added a shared premium gate state selector/hook in `src/stores/billingStore.selectors.js`.
- Added reusable locked-feature UI in `src/components/premium/PremiumFeatureGate.jsx`.
- Added app-level premium prompt ownership through `src/components/premium/PremiumPromptProvider.jsx` and `src/components/premium/PremiumPromptContext.js`.
- Kept `usePremiumPrompt` as the screen-facing API so existing screens can continue opening upgrade prompts without reimplementation.
- Wrapped the authenticated app shell in the premium prompt provider so prompts survive source overlay unmounts.
- Removed the premium prompt modal from inside `MoreOverlay`; the More row now opens the shared app-level prompt.
- Protected the Projection Simulator screen itself with `featureKeys.simulator`, so direct route access no longer bypasses the More menu gate.
- Added focused tests for direct simulator gating and app-level prompt persistence.

## Current premium architecture map

- Feature definitions and upgrade copy live in `src/domain/features.js`.
- Subscription normalization and entitlement decisions live in `src/domain/subscription.js`.
- Billing state and selector hooks live in `src/stores/billingStore.*`.
- Premium prompt UI is rendered once at app-shell level by `PremiumPromptProvider`.
- Screen/components request premium prompts through `usePremiumPrompt(source)`.
- Shared locked-feature UI lives in `PremiumFeatureGate`.

## Still pending from the audit

These were verified but intentionally not changed in this small slice:

- Insights advanced/charts premium split is still not enforced.
- Projection PDF export is still not gated by `featureKeys.exports`.
- Billing return state for `?stripe=checkout-cancelled` is still not handled.
- Premium screen copy still contains Stripe/sandbox implementation wording.
- Backend entitlement constants still need coverage alignment with the frontend feature catalog.
- Mutation-level premium guards for history adjustments and template writes still need a separate, careful phase.
- Ads/ad-free readiness behavior was not changed.

## Guardrails preserved

- No package dependency versions were changed.
- `package-lock.json` was not intentionally modified.
- Firebase rules/data contract were not changed.
- Stripe product/price IDs and billing product rules were not changed.
- Simulator math, macro calculations, food logging, Quick Log, Meals/templates business logic, onboarding, PWA/service-worker behavior, top nav, bottom nav, and toast visuals were not changed.
