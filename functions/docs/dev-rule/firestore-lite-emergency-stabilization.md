# FIRESTORE-49 — Firestore Lite emergency stabilization

Date: 2026-06-04
Status: Implemented as emergency stabilization before ARCH-06

## Reason

Live QA on staging continued to show Firestore `12.13.0` internal assertion loops:

- `FIRESTORE INTERNAL ASSERTION FAILED: Unexpected state (ID: ca9)`
- repeated `FIRESTORE INTERNAL ASSERTION FAILED: Unexpected state (ID: b815)`

The stack traces were not limited to the removed billing entitlement listener. They appeared during normal reads from profile, onboarding, and history paths. That proves the blocker is not only a custom `onSnapshot` usage. The full Firestore web SDK can internally use watch/listen transport for ordinary document/query reads, and that transport path was poisoning the client session.

## Emergency architecture decision

For the web client, move production Firestore reads and writes from the full Firestore SDK to Firestore Lite:

```js
firebase/firestore/lite
```

Firestore Lite avoids realtime listener/watch-stream infrastructure. fitmacros currently does not require realtime Firestore listeners for the core app flows under active QA. The priority is restoring stable reads/writes for:

- Profile/onboarding baseline
- Today/History reads
- Quick Log/manual writes
- Meals/templates
- Targets/profile writes
- Auto-log/client maintenance writes

## Scope

Changed client-side Firestore imports under `src/` from the full SDK to Firestore Lite.

Removed the `enableNetwork(db)` dependency from `sessionController`. Firestore Lite does not expose the full SDK's online/offline network toggle. Session readiness now verifies Auth token readiness; actual Firestore transport readiness is proven by the operation runner and repo operations.

Kept Firebase Auth, Functions, Storage, and backend Functions unchanged.

## UX cleanup included

The billing entitlement check remains passive and must not display a top-page warning banner. Billing polling failures now preserve the last known subscription state quietly and report internally only.

The passive account-deletion status check is skipped in staging/development to avoid noisy Cloud Functions CORS errors during app QA. User-triggered delete/restore actions still call the Functions endpoint.

## Not changed

- Firestore rules
- Food macro calculations
- Quick Log math/idempotency from ARCH-05
- Profile/onboarding baseline contracts from ARCH-04
- Today/History read migration plan for ARCH-06
- Billing product rules
- Ads/analytics
- Navigation chrome
- Simulator math

## Follow-up

ARCH-06 can resume only after staging confirms:

1. no `PersistentListenStream` stack loops,
2. no Firestore `ca9` / `b815` loops,
3. Quick Log writes succeed,
4. meal/template creation succeeds,
5. Profile baseline can recover or produce a properly classified app-safe state.
