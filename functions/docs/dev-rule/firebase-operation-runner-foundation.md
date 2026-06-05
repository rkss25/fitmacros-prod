# ARCH-03 — Firebase Operation Runner Foundation

**Date:** 2026-06-04  
**Phase:** ARCH-03 — Operation runner foundation  
**Source of truth:** `fitmacros_arch02_session_controller_foundation_full_repo.zip`  
**Phase deliverable:** Operation-runner foundation only. No Firebase repository migration was performed.

## Phase tracker

| Field | Status |
|---|---|
| Current Architecture Phase | ARCH-03 — Operation runner foundation |
| Phase status | Completed |
| Scope | Add typed read/write operation runner contracts, read/write policies, session recovery integration, diagnostics, and tests. |
| Out of scope | Profile/onboarding migration, Quick Log migration, Today/History migration, UI changes, Firestore rules changes, simulator/billing/ads/analytics changes. |
| Next phase | ARCH-04 — Migrate Profile/onboarding baseline |

## Why this phase exists

ARCH-01 mapped the Firebase/Auth operation surface. ARCH-02 introduced first-class Firebase session readiness. ARCH-03 adds the shared operation contract that later migrations will use.

This phase intentionally does **not** move every Firebase repository onto the new runner. The runner is added and tested first so later phases can migrate one area at a time without broad rewrites.

## Added foundation

### `src/lib/firebase/operationRunner.js`

Exports:

- `readWithFirebaseSession(options)`
- `writeWithFirebaseSession(options)`
- `classifyFirebaseOperationError(error, options)`

The runner:

- ensures Firebase session readiness through the ARCH-02 session controller;
- uses the existing resilient read/write helpers initially;
- can mark the shared session as degraded;
- can recover session before retry when policy allows it;
- returns product-safe typed result objects instead of leaking raw Firebase errors.

### `src/lib/firebase/operationResult.js`

Defines the product-safe result status constants and builders.

Read statuses:

```text
success
missing
unavailable
rejected
```

Write statuses:

```text
success
already-applied
unavailable
rejected
```

### `src/lib/firebase/readPolicy.js`

Defines read priority and stale-data behavior for future migrations.

Supported priority values:

```text
critical
passive
```

Supported stale-data policies:

```text
none
keep-last-known
fallback
```

### `src/lib/firebase/writePolicy.js`

Defines write priority, retry limits, recovery behavior, and idempotency guardrails.

Supported priority values:

```text
user-action
background
maintenance
```

The write policy can limit retry attempts when idempotency cannot be proven.

## Result contracts

### Read result contract

```js
{ status: 'success', data, reasonCode: '' }
{ status: 'missing', data: null, reasonCode: '' }
{ status: 'unavailable', data: staleOrFallback, reasonCode }
{ status: 'rejected', data: null, reasonCode }
```

### Write result contract

```js
{ status: 'success', data, reasonCode: '' }
{ status: 'already-applied', data, reasonCode: '' }
{ status: 'unavailable', data: null, reasonCode }
{ status: 'rejected', data: null, reasonCode }
```

## Guardrails preserved

- No production Firebase repo call site was migrated in ARCH-03.
- Existing emergency fixes remain intact.
- Durable payload/schema failures are returned as `rejected`, not retried forever.
- Recoverable session/network failures can return `unavailable` with stale/fallback data where policy allows.
- User-triggered writes can report `already-applied` for future idempotent retry flows.
- Non-idempotent writes can be configured to avoid aggressive retry.

## ARCH-03 exit criteria

- [x] Operation runner module added.
- [x] Read/write result helpers added.
- [x] Read/write policy modules added.
- [x] Session controller integration added.
- [x] Read success/missing/unavailable/rejected behavior tested.
- [x] Write success/already-applied/unavailable/rejected behavior tested.
- [x] Session recovery before retry tested.
- [x] Non-idempotent retry limiting tested.
- [x] No repository migration mixed into this phase.

## Next phase

Proceed to **ARCH-04 — Migrate Profile/onboarding baseline**.

ARCH-04 should migrate `getInitialOnboardingRecordResult()` and `saveInitialOnboardingRecord()` onto this runner and remove local Profile retry only after controller-driven retry behavior is tested.
