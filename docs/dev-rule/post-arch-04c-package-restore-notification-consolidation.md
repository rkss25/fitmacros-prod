# POST-ARCH-04C — Package Restore and Notification Catalog Consolidation

## Scope

This pass preserves the working package files supplied during validation and consolidates shared notification copy back into the existing UI feedback store layer.

## Changes

- Restored the validated root `package.json` and `package-lock.json` package files without changing dependency versions.
- Removed the separate `src/lib/notifications/notificationMessages.js` catalog.
- Moved shared toast copy into `src/stores/uiStore.helpers.js` as the single UI feedback message master.
- Updated Meals and Quick Log composer flows to import `feedbackMessages` from the existing UI feedback layer.
- Preserved the existing toast pathway: `showFeedbackToast()` / `resolveFeedback()` → UI store feedback state → `GlobalFeedbackLayer` → `ToastNotice`.
- Kept persistent dismissible system notices on the same shared toast path using the existing `dismissible` and `persistent` toast fields.
- Adjusted toast layout so message content is vertically centered, actions align to the right, and full messages wrap instead of being clipped.

## Guardrails

- Do not introduce a second notification catalog or banner system.
- Do not route system/product errors through screen-specific inline cards.
- Form field validation may still live inside forms when it is tied to a specific input.
- Shared toast copy should live in the UI feedback helper layer.
