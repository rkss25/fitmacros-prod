# Premium gating audit status

Status date: 2026-06-09

## Source of truth

This document reflects the current uploaded repo after the approved PREMIUM-02, PREMIUM-03, PREMIUM-04, PREMIUM-05, and PREMIUM-06 hardening slices. The repo remains the source of truth for implementation details.

## Implemented in PREMIUM-02 / PREMIUM-03

- Added a shared premium gate state selector/hook in `src/stores/billingStore.selectors.js`.
- Added reusable locked-feature UI in `src/components/premium/PremiumFeatureGate.jsx`.
- Added app-level premium prompt ownership through `src/components/premium/PremiumPromptProvider.jsx` and `src/components/premium/PremiumPromptContext.js`.
- Kept `usePremiumPrompt` as the screen-facing API so existing screens can continue opening upgrade prompts without reimplementation.
- Wrapped the authenticated app shell in the premium prompt provider so prompts survive source overlay unmounts.
- Removed the premium prompt modal from inside `MoreOverlay`; the More row now opens the shared app-level prompt.
- Protected the Projection Simulator screen itself with `featureKeys.simulator`, so direct route access no longer bypasses the More menu gate.
- Added focused tests for direct simulator gating and app-level prompt persistence.

## Implemented in PREMIUM-04

- Gated Projection report PDF export through `featureKeys.exports` in `ProjectionReportPdfButton`.
- Kept the export button visible but disabled while billing access is still restoring, avoiding a locked-state flash.
- Routed locked PDF export attempts to the shared premium prompt instead of generating a PDF.
- Gated Insights chart/trend sections through `featureKeys.charts`.
- Gated Insights smart analysis through `featureKeys.advancedInsights`.
- Kept Insights highlights visible for free users as the basic/free Insights surface.
- Added focused tests for PDF export gating and Insights premium section gating.

## Implemented in PREMIUM-05

- Updated `src/features/premium/PremiumPlansScreen.jsx` so the Premium page uses calm customer-facing copy instead of Stripe sandbox, webhook, or implementation-source wording.
- Kept the existing checkout and customer-portal function boundaries unchanged; only the user-facing labels and explanatory text were refined.
- Updated `src/features/premium/PremiumPlansScreen.module.css` so Premium can retain a distinct accent while using fitmacros shared tokens, cards, buttons, spacing, shadows, and responsive behavior.
- Updated `src/components/premium/GoPremiumModal.jsx` and `GoPremiumModal.module.css` so upgrade prompts use the premium token instead of warning/orange styling and continue to use the shared `DialogOverlay`, `Card`, and `Button` primitives.
- Added focused Premium screen tests to guard customer-facing copy and prevent sandbox/webhook implementation wording from returning.

## Implemented in PREMIUM-06

- Moved Stripe checkout success, checkout cancellation, entitlement-sync delay, and entitlement-refresh failure messaging into the centralized toast master instead of the custom `AuthenticatedShell` upgrade banner family.
- Added handling for `?stripe=checkout-cancelled` so cancelled Stripe returns show one calm shared toast and remove the return query parameter.
- Kept successful Stripe checkout entitlement polling intact, including billing snapshot refresh and the existing purchase-completed analytics event.
- Cleaned the Stripe return query parameter after success, timeout, cancellation, or verification failure so billing return messages do not repeat on refresh.
- Fixed the stale offline write test/message contract by aligning `runResilientWrite` and its test with the current centralized offline copy: `You are currently offline.`
- Added focused tests for checkout cancellation, successful checkout verification, verification failure, and offline write blocking.

## Current premium architecture map

- Feature definitions and upgrade copy live in `src/domain/features.js`.
- Subscription normalization and entitlement decisions live in `src/domain/subscription.js`.
- Billing state and selector hooks live in `src/stores/billingStore.*`.
- Premium prompt UI is rendered once at app-shell level by `PremiumPromptProvider`.
- Screen/components request premium prompts through `usePremiumPrompt(source)`.
- Shared locked-feature UI lives in `PremiumFeatureGate`.
- Direct screen access to the Projection Simulator is protected by `PremiumFeatureGate`.
- Projection PDF export uses the shared export gate and premium prompt.
- Insights keeps highlights free and gates charts/advanced analysis through shared premium gates.
- Stripe checkout return handling lives in `useStripeSuccessPoller` and routes user-facing billing status through `feedbackToastMaster`.

## Still pending from the audit

These were verified but intentionally not changed in these small slices:

- Backend entitlement constants still need coverage alignment with the frontend feature catalog.
- Mutation-level premium guards for history adjustments and template writes still need a separate, careful phase.
- Ads/ad-free readiness behavior was not changed.
- Public pricing and authenticated premium pricing still need a product decision before alignment.

## Guardrails preserved

- No package dependency versions were changed.
- `package-lock.json` was not intentionally modified.
- Firebase rules/data contract were not changed.
- Stripe product/price IDs and billing product rules were not changed.
- Simulator math, macro calculations, food logging, Quick Log, Meals/templates business logic, onboarding, PWA/service-worker behavior, top nav, bottom nav, and toast visuals were not changed.
