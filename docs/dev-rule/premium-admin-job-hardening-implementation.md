# Premium, Admin Jobs, Observability, and Scaling Hardening Implementation

Date: 19-Jun-2026

## Scope

This implementation follows the code-based audit and applies only the approved hardening phases that do not change the intentionally configured 14-day trial copy / 1-day Paddle sandbox trial test setup.

## Implemented changes

### Premium trial identity hardening

- Added a server-owned `trialIdentities` collection for normalized email hash reservation and used-trial marking.
- Checkout intent now reserves the normalized email hash before returning a trial price.
- Trial usage writes now also mark the global trial identity as used.
- Firestore rules explicitly deny all client access to `trialIdentities`.

### Template access reconciliation cost hardening

- Template access reconciliation now skips no-op writes when the server-owned lock state and access rank are already correct.
- Job summaries include updated/skipped counts so Admin logs can show whether the reconciliation actually wrote anything.

### Admin metrics and server job scaling hardening

- Admin metrics rebuild no longer depends on broad `users` and `entitlements` scans for normal rebuild paths.
- User/profile counts now use Firestore count aggregation queries.
- Premium user counts now use an indexed active-premium entitlement query.
- Daily movement rebuild reads existing daily aggregate docs rather than reconstructing history from broad scans.
- Manual auto-log schedule seeding now uses an indexed, limited active-premium entitlement query instead of scanning all entitlements.

### Observability console-noise and cost hardening

- Client observability transport now keeps all records locally, but throttles repeated identical remote sends after 10 records per minute.
- Backend observability ingest now has an in-memory per-instance throttle that accepts but does not log repeated identical records after 30 records per minute.
- Existing cross-origin credentialless fetch behavior remains preserved.

## Deployment notes

Firebase deployment is required because Functions, Firestore rules, and Firestore indexes changed.

Frontend deployment is required because the client observability transport changed.

## Validation expectations

- `node --check functions/index.js`
- Targeted observability transport test
- Relevant billing/admin/template focused tests if practical
- `npm run build`
- Deploy Firestore indexes before relying on the new active-premium entitlement query at scale

## Not changed

- The visible 14-day trial copy was intentionally left unchanged because the 1-day Paddle sandbox/product trial setting is being used only to test gating in a natural flow.
- No Premium page visibility logic was changed.
- No Admin screen layout or KPI ordering was changed.
- No product features were removed.

## Follow-up regression lock and Admin metrics correction

Date: 19-Jun-2026

### Admin overview metric caps

- Admin overview raw counts should not be capped against `totalUsers` before display.
- The backend now preserves raw `premiumUsers`, `activeUsers`, `onboardedUsers`, and `newUsers7d` counts.
- Derived percentages remain capped to 0-100% to avoid impossible percentage UI during temporary aggregate drift.
- `freeUsers` remains derived as `max(totalUsers - premiumUsers, 0)`.

### Regression tests added

- More menu tests now verify that Go Premium remains visible when Premium features are locked and unlocked.
- More menu tests now verify that Go Premium routes to the Premium tab.
- Billing selector tests now verify Actual mode uses real entitlement state for admins.
- Billing selector tests now verify non-admin users cannot spoof Premium through simulation state.
- Projection Simulator tests were aligned to the current shared Premium gate copy.

## Follow-up server cost and retention hardening

Date: 19-Jun-2026

### Server-owned operational retention

- Added bounded retention metadata to new Admin audit logs and Paddle webhook event tracking docs.
- Added a scheduled server retention cleanup function that deletes old `adminAuditLogs` and `paddle_webhook_events` records in small daily batches.
- Cleanup is intentionally backend-only and does not change user-facing behavior, Admin layout, Premium gating, Paddle checkout flow, or job execution flow.
- The cleanup uses conservative 90-day retention windows and capped batch deletes to avoid broad, expensive deletes.

### Why this matters for scale

- Admin audit logs and Paddle webhook event records are useful operationally, but they are server-owned collections that should not grow forever.
- Keeping these records bounded reduces long-term Firestore storage, index storage, and Admin operational noise while preserving enough history for normal troubleshooting.
- This is complementary to the existing `adminJobRuns` pruning and the queue-first reconciliation model.

### Deployment note

- Deploy the new `scheduledServerRetentionCleanup` scheduled Function with the other Functions changes.
- If a Firestore TTL policy is added later for the shared `expiresAt` field, the scheduled cleanup can remain as a safe fallback or be simplified after verifying TTL behavior in production.

## Follow-up: Admin / Premium / Free access-tier hardening

Admin is now treated as a first-class access tier instead of being forced into a fake Premium billing plan.

- `Admin` means a server-issued custom claim grants full internal access for verification and operations.
- `Premium` means a real backend-owned Paddle entitlement is active.
- `Free` means no Admin role and no active Premium entitlement.
- The Admin plan simulator remains frontend-only and only affects the current Admin UI session.
- Admin `Actual` mode now resolves to `Admin` access, even when the real billing plan is Free.
- Admin `Free` and `Premium` simulator modes still override only the frontend UI for QA.
- Backend auto-log and template-access reconciliation now honor the verified Admin custom claim when deciding server-owned feature eligibility.
- Paddle checkout, trial eligibility, one-trial enforcement, and billing reconciliation remain billing-owned and are not affected by the simulator.

The Go Premium screen now distinguishes role-based Admin access from paid Premium access. Admins can still see pricing for QA/reference, but Actual Admin mode no longer presents Admin access as a Paddle subscription.

## Follow-up: Admin label and compact shared search header polish

- The Admin plan simulator keeps the internal `actual` mode value, but the visible Admin control now labels that mode as `Admin` for clarity.
- The Go Premium Admin action label was shortened from `Admin access active` to `Admin` while preserving disabled role-access behavior.
- Server Jobs now presents `Description` and `Schedule` as separate shared summary wrappers instead of combining schedule text inside the description value.
- The Auto-log Backfill description now reads `Creates due server-owned recurring meal logs for eligible users.` so it covers Premium and Admin access without over-explaining billing internals.
- The shared `SearchFilterQuickAddHeader` now places the Add button beside the search field with matching height. This updates Quick Log and Meals/Templates through the shared header instead of screen-specific CSS.


## Follow-up: Server Jobs description compact correction

- Server Jobs now returns to a single `Description` shared summary field.
- Auto-log Backfill copy reads: `Creates due server-owned recurring meal logs for eligible Premium users. The schedule runs every 30 minutes.`
- The separate Schedule summary card was removed because the single field is clearer and more compact for this Admin section.


## Follow-up: Server Jobs selector compact polish

- Removed the visible `Jobs` label from the Server Jobs selector.
- Expanded the shared select control to the full available card width.
- Preserved accessibility by keeping an `aria-label` on the select control.


## Follow-up: Restore shared Add button in compact search header

- Restored the shared `Add` button inside `SearchFilterQuickAddHeader` beside the search field.
- Added a component regression test so Quick Log and Meals/Templates cannot silently lose the shared Add button again.


## Follow-up: Shared Add button edge correction

- Updated the shared Quick Log / Meals Add button to use the shared rounded button edge token while staying height-aligned with the search field.
- This keeps the compact header layout without making the Add button corners sharper than the shared app button treatment.

## Follow-up: Shared overlay blur, composer footer sizing, and meal description field

- Added shared overlay backdrop tokens based on the approved More menu blur treatment:
  - `--overlay-backdrop-background`
  - `--overlay-backdrop-filter`
  - `--overlay-backdrop-webkit-filter`
- Updated modal/backdrop users that had their own blur treatment to consume the shared tokens so Premium prompts, composers, More overlays, and projection report overlays no longer drift into bluish one-off backdrops.
- Refined the shared `BottomComposer` footer sizing so mobile/PWA composer action bars stay shorter and vertically centered while still respecting safe-area padding.
- Added an optional `Description` field to the shared `MealComposerForm`.
- The Description field is not required, stays compact by default, expands on focus, and is persisted through Quick Add, saved templates, template snapshots, and server-owned auto-log entries.
- Firestore rules were updated to allow optional `description` fields on template documents, template snapshots, and daily log entries while preserving length limits.

## Follow-up: Shared modal blur and meal composer description

- Added shared overlay backdrop tokens based on the approved More menu backdrop treatment.
- Replaced the stronger/bluish modal blur treatments on Premium prompts, bottom composers, More modal surfaces, and the Projection detailed report overlay with the shared neutral backdrop tokens.
- Adjusted the shared bottom composer footer so mobile/PWA composer action buttons sit in a more compact, vertically centered action area while still respecting safe-area padding.
- Added an optional `Description` field to the shared meal composer form.
- The Description field is not required, starts at normal input height, and expands while focused so users can write notes, preparation details, or recipes.
- Description data is preserved through template create/update, Quick Add one-off entries, saved-template creation from Quick Add, template snapshots, and server-owned auto-log snapshots.
- Firestore rules now allow optional `description` fields on templates, daily log entries, and template snapshots while keeping the field bounded to 2,000 characters.
