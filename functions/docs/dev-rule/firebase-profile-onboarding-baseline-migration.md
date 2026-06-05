# ARCH-04 — Profile/onboarding baseline migration

**Date:** 2026-06-04  
**Phase:** ARCH-04 — Migrate Profile/onboarding baseline  
**Source of truth:** `fitmacros_arch03_operation_runner_foundation_full_repo.zip`  
**Phase deliverable:** Migrate the `initial_profile` onboarding baseline read/write path onto the ARCH-03 Firebase operation runner.

## Phase tracker

| Field | Status |
|---|---|
| Current Architecture Phase | ARCH-04 — Migrate Profile/onboarding baseline |
| Phase status | Completed |
| Scope | Move `getInitialOnboardingRecordResult()` and `saveInitialOnboardingRecord()` onto the shared operation runner while preserving product-safe Profile baseline UI states. |
| Out of scope | Quick Log/manual writes, Today/History reads, Meals/templates, targets/profile writes, Firestore rules, simulator, billing, ads, analytics, shared nav, PWA viewport, and macro math. |
| Next phase | ARCH-05 — Migrate Quick Log/manual writes |

## What changed

### `src/lib/firebase/onboardingRepo.js`

The initial onboarding baseline path now uses the ARCH-03 operation runner:

- `getInitialOnboardingRecordResult(uid)` uses `readWithFirebaseSession()`.
- `saveInitialOnboardingRecord(uid, recordInput)` uses `writeWithFirebaseSession()`.
- Existing `initial_profile` documents are treated as idempotent `already-applied` writes and are not overwritten.
- Failed/unavailable/rejected reads are mapped to the existing Profile-safe `FAILED` baseline state instead of pretending the document is missing.
- Existing missing documents are still mapped to `MISSING`.
- Existing loaded documents are normalized and mapped to `LOADED`.
- Invalid document shapes are mapped to `INVALID` before normalization can fabricate default values.

## Result mapping

### Read mapping

| Operation runner result | Onboarding baseline state |
|---|---|
| `success` + valid shape | `loaded` |
| `success` + invalid shape | `invalid` |
| `missing` | `missing` |
| `unavailable` | `failed` |
| `rejected` | `failed` |

### Write mapping

| Operation runner result | Public API behavior |
|---|---|
| `success` | returns normalized onboarding record |
| `already-applied` | returns existing normalized onboarding record |
| `unavailable` | throws a calm required-write error with reason code |
| `rejected` | throws a calm required-write error with reason code |

The write API intentionally still throws on unsuccessful writes because onboarding completion must not continue without the required baseline snapshot.

## Profile screen compatibility

The Profile screen now listens for the shared Firebase session controller returning to `firestore-ready` after a failed baseline read and retries the baseline lookup. The previous timed retry fallback remains in place for now as a compatibility guard. It should only be removed after later phases prove that controller-driven recovery and migrated read policies cover the full lifecycle without regression.

## Guardrails preserved

- No Firestore rules changed.
- No Profile UI redesign was made.
- No onboarding design changes were made.
- No Quick Log, Today, History, Meals, target/profile write, auto-log, entitlement, billing, ads, analytics, simulator, nav, or PWA behavior was changed.
- Existing emergency fixes remain intact until later phases replace them with tested central behavior.

## Tests

ARCH-04 targeted tests cover:

- loaded `initial_profile` rendering/read result;
- true missing document handling;
- failed read handling without fake missing;
- invalid document shape handling;
- required baseline write success;
- existing `initial_profile` already-applied behavior;
- required baseline write failure blocking onboarding completion;
- Profile baseline card loaded/missing/failed UI states;
- Profile screen retry linkage to Firebase session readiness.

## Exit criteria

- [x] `getInitialOnboardingRecordResult()` uses `readWithFirebaseSession()`.
- [x] `saveInitialOnboardingRecord()` uses `writeWithFirebaseSession()`.
- [x] Read failure, missing document, and invalid document remain distinct internally.
- [x] UI does not claim a saved record is missing when the read failed.
- [x] Existing `initial_profile` records can be treated as already-applied writes.
- [x] Onboarding completion remains blocked if the required baseline snapshot write fails.
- [x] No unrelated Firebase operations were migrated in this phase.

## Next phase

Proceed to **ARCH-05 — Migrate Quick Log/manual writes**.
