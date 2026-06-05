# POST-ARCH-04B — Notification Catalog and Shared Input Bounds Revamp

## Status
Completed on 2026-06-05.

## Scope
This pass corrected two issues found during QA after POST-ARCH-04:

1. Toast notifications must always display their full message and use short, clear copy.
2. User-entered text and numeric values must be bounded through shared rules instead of one-off screen checks.

## Notification rules
- Use one shared toast system.
- Do not create a second banner/system-notice family.
- Toast messages should come from `src/lib/notifications/notificationMessages.js` when the message is shared/common.
- Toast messages must wrap and remain readable; important feedback must not be clipped or ellipsized.
- Form field validation can remain inside forms, but transaction/system feedback should use the toast path.

## Shared input limits
Shared limits live in `src/domain/inputLimits.js` and are applied through `src/lib/forms/inputBounds.js`.

Current key limits:

- Food/meal name: 100 characters
- Meal calories: 0–5000
- Meal protein: 0–500g
- Meal carbs: 0–800g
- Meal fat: 0–300g
- Meal servings: 0.25–20
- Adjustment calories: -5000–5000
- Adjustment macros: -500g–500g
- Height: 100–260cm
- Weight: 25–400kg
- Daily target calories: 800–8000
- Daily target macros: 0–1000g

## Applied surfaces
- Meals template composer
- Quick Log composer
- History adjustment composer
- Profile edit composer
- Profile information/target controls
- Projection simulator body/target inputs
- Template domain validation and write sanitization
- Macro split preview normalization

## Guardrails
Future input fields should not define product limits inline unless a shared limit does not exist yet. Add or extend `INPUT_LIMITS`, then apply through `inputBounds` helpers.
