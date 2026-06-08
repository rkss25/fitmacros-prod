# M-PWA-09 — Offline write sync architecture

Date: 2026-06-07
Status: Architecture only. No runtime implementation.

## Purpose

M-PWA-09 defines the future offline write-sync architecture for fitmacros without adding queued writes now. The current production-readiness boundary remains read-only offline UX: the app may reopen cached shell assets or a static fallback, but food logging, template updates, profile changes, billing, and account data mutations still require a live connection.

This document exists so future offline-write work has a safe contract before any code touches food logging, Firestore writes, operation replay, or Firebase rules.

## Non-negotiable current boundary

The current app must not implement or imply any of the following until a separately approved offline-sync implementation phase begins:

- offline food logging;
- queued writes;
- background sync;
- IndexedDB mutation replay;
- silent write replay after reconnect;
- authenticated Firebase response caching in the service worker;
- template, auto-log, billing, account, or profile mutation replay;
- Firebase rules/data-contract changes for offline operation IDs.

Current offline copy and recovery screens must remain honest: live changes need connection, and nothing is queued while offline.

## Why offline write sync is a major phase

Offline mutation sync can easily create duplicate logs, stale macro totals, invalid records, and user-trust issues. A safe implementation needs all of these before any user-facing offline write is enabled:

- durable client operation IDs;
- idempotent server/data-layer handling;
- replay ordering;
- auth/session refresh handling;
- conflict resolution;
- validation before persistence;
- failed replay observability;
- user-visible pending/synced/failed states;
- duplicate prevention in daily summaries;
- tests for reconnect, reload, sign-out, account switch, and deployment-update recovery.

## Future architecture proposal

### Operation envelope

Every future offline mutation should be stored as an operation envelope, not as a raw Firestore document write.

Recommended fields:

| Field | Purpose |
| --- | --- |
| `clientOperationId` | Stable UUID generated once on the client; used for idempotency. |
| `operationType` | Narrow allowed operation name, for example `manualQuickLogCreate`. |
| `schemaVersion` | Enables future operation migrations and replay guards. |
| `accountId` | Account scope for validation and account-switch safety. |
| `userId` | Authenticated user that created the operation. |
| `createdAtClient` | Client timestamp for audit/order display only. |
| `targetDayKey` | Day affected by the operation. |
| `payload` | Validated operation payload, not arbitrary UI state. |
| `status` | `pending`, `syncing`, `synced`, `failed`, or `abandoned`. |
| `attemptCount` | Replay retry tracking. |
| `lastAttemptAt` | Last replay attempt timestamp. |
| `lastErrorCode` | Normalized failure reason for support/debugging. |

### Initial allowed operation, if ever approved

The first implementation should be limited to one write type:

```text
manualQuickLogCreate
```

Do not start with templates, recurring meals, auto-log, profile updates, target changes, billing, account deletion, or multi-document write flows. Those have more complex conflict and replay risks.

### Idempotency rule

A replayed operation must never create a duplicate food entry. The data layer must be able to answer:

```text
Has this clientOperationId already been applied for this account/day/user?
```

If yes, replay must become a no-op and mark the operation as synced.

### Replay rule

Replay should run only when all of these are true:

- browser is online;
- auth session is confirmed;
- account context is loaded;
- operation belongs to the current account/user;
- operation schema version is supported;
- operation payload passes the same validation as online writes;
- no blocking deployment-update recovery is active.

### Failure rule

A failed replay must not retry forever. The runner should classify failures:

| Failure type | Handling |
| --- | --- |
| transient network/server issue | retry with backoff. |
| auth/account mismatch | pause and require user action. |
| validation failure | mark failed; do not replay forever. |
| Firebase permission denial | mark failed; surface support-safe copy. |
| duplicate/idempotent success | mark synced without creating another entry. |

### UI rule

Offline write sync requires explicit UI states before launch:

- pending local log;
- syncing;
- synced;
- failed and needs retry/remove;
- account mismatch or sign-in required.

Do not hide pending operations as if they were fully saved. Do not count them in final synced totals unless the product explicitly designs a local/pending totals state.

## Future implementation sequence

This is the recommended order for a later major phase, not work completed in M-PWA-09.

1. Add an architecture-specific operation store behind a feature flag.
2. Add operation envelope validation and tests.
3. Add idempotent write path for one operation type only.
4. Add replay runner with auth/account/session guards.
5. Add pending/synced/failed UI states.
6. Add duplicate-prevention tests across reconnect, reload, and replay.
7. Add Firestore rules/data-contract review only after the data model is finalized.
8. Run live QA on Android, iOS installed PWA, desktop Chrome, and slow/reconnect scenarios.
9. Expand to more write types only after the first operation type is stable.

## Validation expectation for any future implementation

A future offline-write implementation must pass the normal mobile/PWA validation suite plus targeted tests for:

- duplicate prevention;
- replay ordering;
- reconnect after app close;
- sign-out before replay;
- account switch before replay;
- stale deployment while operations are pending;
- rules rejection;
- failed-operation copy;
- no background replay when the user has not entered the app shell.

## M-PWA-09 acceptance criteria

M-PWA-09 is complete when:

- offline write sync is documented as a future architecture only;
- the current app remains read-only while offline;
- no runtime code adds queued writes, background sync, or mutation replay;
- no package files change;
- no Firebase rules/data-contract changes are made;
- the final mobile/PWA release QA phase can reference this boundary.
