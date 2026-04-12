# Monetization Trust Model

## Launch position

For launch, FitMacros treats template library and weekly template-management limits as **soft app-level limits**, not backend-enforced entitlements.

## Current source of truth

- Billing and Premium entitlement: Stripe + webhook-synced Firestore
- Template library and weekly template-management counters: client-side app state / local storage

## Why this is acceptable for launch

- It avoids late-stage backend complexity in a trust-sensitive area
- It preserves the current template UX without introducing regressions
- It keeps the Premium billing path authoritative while being honest about non-billing template limits

## Product copy rule

Do not describe free template limits as strict backend-enforced subscription controls.
Use wording that reflects the current implementation truth, such as:

- "Free plan includes up to X saved templates in the app"
- "Free plan includes up to Y template edits or deletes per week on this device"
- "Premium removes that free-plan limit"

## Future hard-enforcement path

If template limits become a material revenue-control requirement, move the source of truth to backend-owned entitlement-aware data before describing them as hard limits.
