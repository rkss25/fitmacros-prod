# fitmacros deletion ledger

This is the single active deletion ledger. It records current intentional removals at a summary level so the repo does not carry duplicate cleanup logs.

## 2026-06-28 — Documentation and log cleanup

Removed documentation-only files after repository search confirmed they were not imported by source code, tests, package scripts, Firebase config, Vite config, Vercel config, or runtime validators.

Removed root duplicate ledger:

- `DELETE_MANIFEST.md`

Removed historical product-intelligence phase notes and replaced them with `docs/brain/status.md`:

- `docs/brain/product-intelligence-pi1a-status.md`
- `docs/brain/product-intelligence-pi2-status.md`
- `docs/brain/product-intelligence-pi3-status.md`
- `docs/brain/product-intelligence-pi4-status.md`
- `docs/brain/product-intelligence-pi5-status.md`
- `docs/brain/product-intelligence-pi6-status.md`
- `docs/brain/product-intelligence-pi7-projection-contract-status.md`
- `docs/brain/product-intelligence-post-pi6-audit.md`

Removed historical one-off dev-rule and hardening reports. Current active documentation remains in `docs/README.md`, `docs/dev-rule/development-session-rules.md`, `docs/dev-rule/firebase-operation-inventory.md`, `docs/dev-rule/pwa-installability-and-offline-shell.md`, `docs/dev-rule/pwa-screen-finalization-and-native-mobile-plan.md`, and `docs/dev-rule/auth-provider-foundation-hardening.md`.

- `docs/dev-rule/admin-console-noise-hardening.md`
- `docs/dev-rule/admin-screen-hardening.md`
- `docs/dev-rule/admin-server-jobs-shared-ui-implementation.md`
- `docs/dev-rule/firebase-arch06-10-combined-stabilization.md`
- `docs/dev-rule/firebase-operation-runner-foundation.md`
- `docs/dev-rule/firebase-profile-onboarding-baseline-migration.md`
- `docs/dev-rule/firebase-quick-log-manual-write-migration.md`
- `docs/dev-rule/firebase-session-controller-foundation.md`
- `docs/dev-rule/firebase-session-warmup.md`
- `docs/dev-rule/firestore-lite-emergency-stabilization.md`
- `docs/dev-rule/input-validation-hardening.md`
- `docs/dev-rule/meal-image-storage-template-log-hardening.md`
- `docs/dev-rule/meal-scanner-camera-flow-hardening.md`
- `docs/dev-rule/paddle-sandbox-billing.md`
- `docs/dev-rule/post-arch-01-toast-layering-error-surface-cleanup.md`
- `docs/dev-rule/post-arch-04-audit-remediation-safe-cleanup.md`
- `docs/dev-rule/post-arch-04b-notification-catalog-input-bounds.md`
- `docs/dev-rule/post-arch-04c-package-restore-notification-consolidation.md`
- `docs/dev-rule/premium-admin-job-hardening-implementation.md`
- `docs/dev-rule/premium-entitlement-authority-implementation.md`
- `docs/dev-rule/premium-gating-audit-status.md`
- `docs/dev-rule/public-landing-hero-asset-hardening.md`
- `docs/dev-rule/public-landing-signin-semantic-migration.md`
- `docs/dev-rule/repo-cleanup-prompt.md`
- `docs/dev-rule/scale-cost-profitability-model.md`
- `docs/dev-rule/surface-background-system.md`
- `docs/dev-rule/template-access-server-jobs-implementation.md`

Removed historical redesign planning/audit documents. Current redesign documentation remains in `docs/redesign/status.md` and `docs/redesign/redesign-standards.md`.

- `docs/redesign/completed-screens-shared-ui-audit.md`
- `docs/redesign/implementation-plan.md`

Validation notes:

- repository-wide markdown reference search was updated so active docs no longer point to removed docs
- runtime validators that depend on documentation were preserved by keeping the required PWA and Firebase inventory docs
- this cleanup changed documentation only; no production source code, tests, Firebase rules, Functions, Storage rules, indexes, package scripts, auth behavior, scanner/camera behavior, billing, ads, onboarding, simulator, food logging, or profile logic was changed

## Previous code cleanup summary

Previous approved code cleanups removed unused CSS modules, stale UI primitives, old Stripe client hooks, dead assisted-camera shims, and split image optimizer files after import/search verification. Detailed historical prose was intentionally not carried forward into this lean ledger. If a removed code path is needed again, verify against the current source tree first instead of restoring from historical notes.
