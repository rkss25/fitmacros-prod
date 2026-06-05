# POST-ARCH-04 — Audit Remediation and Safe Cleanup Implementation

**Date:** 2026-06-05  
**Source of truth:** `fitmacros_post_arch01_toast_layering_error_surface_cleanup_full_repo.zip`  
**Delivery rule:** full repo ZIP only.

## Scope

POST-ARCH-04 implements the issues verified in the POST-ARCH-02 and POST-ARCH-03 audits without changing product scope or redesigning the app.

## Implemented remediation

### Template create idempotency

`src/lib/firebase/templateRepo.js` no longer uses `addDoc()` for saved meal/template creation. Template creates now use:

- a stable `clientActionId` from the store layer;
- deterministic `fm_template_...` document ids;
- an existing-document check before writing;
- the operation runner's idempotency-aware write policy.

This prevents duplicate saved meals if the original create succeeds but the client sees an uncertain failure and retries the same user action.

### Template transaction error surface

`src/features/templates/FoodLibraryScreen.jsx` no longer renders `templateError` inline inside the composer. Template save/update/delete failures continue to route through the shared feedback toast layer. Field/form validation remains allowed inside forms.

### Console diagnostics

`src/lib/firebase/profileRepo.js` no longer writes Firestore user-write diagnostics to the console unless explicit debug configuration is enabled through Firebase debug logging or analytics debug mode.

### Firebase source guard

`scripts/check-firebase-entrypoints.mjs` now classifies completed migrations as approved migrated Firebase boundaries and blocks:

- production client imports from `firebase/firestore`;
- production `onSnapshot()` usage.

Client Firestore access must stay on `firebase/firestore/lite` unless a future approved phase deliberately reintroduces realtime listeners with tests and a product reason.

### Root lockfile policy

The official full repo now includes a root `package-lock.json` for deterministic installs. Temporary StackBlitz packages may omit the lockfile only when explicitly requested.

## Safe deletions

POST-ARCH-04 removed files confirmed by import/search checks as unused or obsolete:

- obsolete toast/network CSS modules;
- unused shared UI primitive prototypes;
- unused projection sticky-summary prototype;
- obsolete daily-log compatibility facade.

`InlineNotice`, `privateContract.js`, `screenTypography.js`, and `routes.config.js` were intentionally preserved because they still have valid active uses.

## Areas intentionally not changed

- Firestore rules
- Firestore Lite transport decision
- daily log math
- Quick Log idempotency behavior
- Profile onboarding baseline behavior
- operation runner/session controller behavior
- toast layer z-index behavior
- bottom nav mask
- top nav behavior
- simulator math
- billing product rules
- ads
- analytics
