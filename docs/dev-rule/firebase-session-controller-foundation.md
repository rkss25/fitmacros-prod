# ARCH-02 — Firebase Session Controller Foundation

**Date:** 2026-06-04  
**Phase:** ARCH-02 — Session controller foundation  
**Source of truth:** `fitmacros_arch01_firebase_operation_inventory_full_repo.zip`  
**Phase deliverable:** Runtime foundation only. No repository migration to the operation runner was performed.

## Phase tracker

| Field | Status |
|---|---|
| Current Architecture Phase | ARCH-02 — Session controller foundation |
| Phase status | Completed |
| Scope | Add a first-class Firebase session controller with status transitions, token/network warmup, online/offline and visibility recovery hooks, retry budget, diagnostics, and tests. |
| Out of scope | No operation runner foundation, no Profile/onboarding migration, no Quick Log migration, no daily read migration, no UI redesign, no Firestore rules changes, no simulator/billing/ads/analytics changes. |
| Next phase | ARCH-03 — Operation runner foundation |

## Why this phase exists

ARCH-01 confirmed that Firebase recovery was spread across warmup, bootstrap, read wrappers, write wrappers, stores, and screens. ARCH-02 creates one shared session-readiness foundation before any repo migration begins.

The controller does not yet replace every Firebase operation. It introduces the central lifecycle state and keeps existing emergency fixes in place until later ARCH phases migrate them safely.

## Added foundation

`src/lib/firebase/sessionController.js` introduces:

- `FIREBASE_SESSION_STATUS`
- `getFirebaseSessionState()`
- `subscribeFirebaseSession(listener)`
- `markFirebaseSessionStarting(reason)`
- `markFirebaseAuthReady(uid, details)`
- `ensureFirebaseSession({ uid, reason, force, forceRefreshToken })`
- `markFirebaseSessionDegraded(reasonCode, details)`
- `requestFirebaseSessionRecovery({ uid, reason, immediate, forceRefreshToken })`
- `startFirebaseSessionController()`
- `stopFirebaseSessionController()`
- `resetFirebaseSessionControllerForTests()`

## First-class statuses

The controller owns the shared Firebase session status values required by the roadmap:

| Status | Meaning |
|---|---|
| `starting` | Auth/session state is not ready yet. |
| `auth-ready` | Auth has settled and a UID may be known, but Firestore readiness has not yet been proven. |
| `firestore-ready` | Auth token warmup and Firestore network enablement succeeded. |
| `degraded` | A Firebase/session/data-layer operation failed and should recover centrally. |
| `recovering` | The controller is actively warming or scheduling recovery. |
| `offline` | Browser is offline or the controller cannot attempt network recovery. |

## Integration performed in ARCH-02

- `sessionWarmupRepo` now delegates to the controller while preserving its existing public functions:
  - `warmAuthenticatedFirebaseSession(uid, options)`
  - `recoverAuthenticatedFirebaseSession(uid)`
  - `clearFirebaseSessionWarmupForTests()`
- `useAppBootstrap` starts the controller lifecycle and mirrors auth readiness into the controller.
- Bootstrap data-layer degradation marks the session as degraded so diagnostics and future operation runner work have a single source of truth.
- The existing bootstrap retry behavior remains in place. It is not removed until later phases prove the controller/runner can replace it safely.

## Guardrails preserved

- No Firebase repo was migrated to a new runner in this phase.
- No existing emergency recovery path was deleted.
- No UI was changed.
- No Firestore rules were changed.
- No simulator, billing, ads, analytics, navigation, or macro logic was touched.

## ARCH-02 exit criteria

- [x] Session controller module added.
- [x] Session states implemented.
- [x] Token/network warmup centralized through controller.
- [x] Warmup success/failure TTL behavior preserved.
- [x] Offline/online lifecycle recovery event handling added.
- [x] Visibility resume recovery hook added for degraded sessions.
- [x] Retry budget/backoff state added.
- [x] Diagnostics subscription API added.
- [x] Tests added for status transitions, success/failure warmup, retry budget, and lifecycle recovery.
- [x] Source guard updated to approve the new controller file.

## Next phase

Proceed to **ARCH-03 — Operation runner foundation**.

ARCH-03 should create the typed read/write operation contracts and shared policies. It should not migrate all repositories in one broad pass.
