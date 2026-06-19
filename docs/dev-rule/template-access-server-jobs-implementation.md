# Template Access Reconciliation and Server Jobs Implementation

## Purpose

This document records the implementation guardrails for Premium-owned template access and generic Admin Server Jobs monitoring.

The implementation is intentionally server-owned. The client may display locked templates and open Premium prompts, but it does not decide which templates are available after Premium expires.

## Product rule

- Premium users can use unlimited saved meal templates.
- Free users can use up to 10 saved meal templates.
- When Premium expires, templates are not deleted or hidden.
- The 10 most recently used, updated, or created templates remain available.
- Additional templates remain visible with the shared Premium lock treatment and cannot be logged until the user upgrades again.
- When Premium becomes active again, all templates become available.

The deterministic Free sorting order is:

1. `lastUsedAt` descending
2. `updatedAt` descending
3. `createdAt` descending
4. template id ascending

## Backend architecture

Template access reconciliation follows the same due-work queue pattern used by the server Auto-log and Premium billing reconciliation jobs.

Queue collection:

```txt
/templateAccessReconciliationQueue/{uid}
```

The queue document records whether a user's template access needs reconciliation and when the work should run.

Important queue fields include:

```txt
uid
eligible
nextRunAt
nextReconcileAt
reconcileReason
queueStatus
billingStatus
lockedUntil
lockedBy
attemptCount
lastPickedAt
lastRunAt
lastResult
lastError
```

Scheduled job:

```txt
scheduledTemplateAccessReconciliation
```

The job runs every 6 hours and queries only due queue documents:

```txt
eligible == true
nextRunAt <= now
orderBy nextRunAt
```

It does not scan all users or all templates globally.

## Queue refresh sources

Template access queue records are refreshed when:

- a Premium entitlement document changes
- a template is created, edited, or deleted
- Premium billing reconciliation updates entitlement truth
- checkout / billing sync updates entitlement truth

This lets billing, templates, Auto-log, and Admin jobs benefit from the same server-owned Premium truth.

## Template document fields

The server may write these access fields onto template documents:

```txt
premiumLocked
premiumLockReason
premiumLockedAt
premiumUnlockedAt
accessState
templateAccessRank
templateAccessUpdatedAt
```

Client writes are allowed to preserve existing values but cannot create or modify these server-owned fields directly.

## UI behavior

Quick Log and Meals/Templates keep locked templates visible. Locked templates show the shared golden Premium lock treatment.

When a locked template is clicked or logged:

1. logging is blocked
2. the shared Premium prompt opens
3. no food entry is created

This preserves trust because users can still see their saved meals and understand why some are locked.

## Admin Server Jobs

Admin monitoring is now job-generic rather than Auto-log-specific.

System Health reports `Server Jobs`.

The Server Jobs section has a selector for:

- Auto-log Backfill
- Premium Billing Reconciliation
- Template Access Reconciliation

The selected job controls the visible status cards, logs, and CSV export. Auto-log keeps its Dry Run / Run Job controls because those controls are specific to that job. Premium Billing and Template Access reconciliation are scheduled queue workers and do not expose manual execute controls in this phase.

## Firestore deployment

This phase changes both Firestore rules and indexes.

Deploy rules because template documents now recognize server-owned access fields.

Deploy indexes because the new queue needs due-work query support.

## Validation

Required checks for this phase:

```bash
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm test -- src/features/admin/AdminScreen.test.jsx src/features/admin/adminApi.test.js src/domain/templates.test.js
npm test -- src/domain/subscription.test.js src/stores/billingStore.selectors.test.js src/stores/billingStore.test.js src/lib/firebase/paddleBilling.test.js src/features/premium/PremiumPlansScreen.test.jsx src/components/premium/usePremiumPrompt.test.jsx src/features/public/publicContentRuntime.test.js
cd functions && npm test
npm run build
rm -rf dist
node scripts/check-generated-artifacts.mjs
```

Firestore rules tests should also be run in an environment with Firebase CLI available:

```bash
npm run test:rules
```
