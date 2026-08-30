# ARCH-01 — Firebase Operation Inventory

**Date:** 2026-06-04  
**Phase:** ARCH-01 — Firebase operation inventory  
**Source of truth:** `fitmacros_firestore_write_recovery_full_repo.zip`  
**Phase deliverable:** Inventory only. No runtime migration or controller implementation was performed.

## Phase tracker

| Field | Status |
|---|---|
| Current Architecture Phase | ARCH-01 — Firebase operation inventory |
| Phase status | Completed |
| Scope | Map Firebase/Auth entry points, classify operation type, wrapper use, retry behavior, UI behavior, idempotency, migration priority, and approved temporary exceptions. |
| Out of scope | Session controller implementation, operation runner implementation, repo migration, UI changes, Firestore rules changes, simulator/billing product changes, analytics/ads changes, macro calculation changes, bottom-nav changes. |
| Next phase | ARCH-02 — Session controller foundation |

## Executive summary

The emergency stabilization work improved the app, but the operation map confirms the architectural issue: Firebase readiness and recovery are spread across warmup, bootstrap, read helpers, write helpers, repos, stores, API helpers, and a few screen-level retry paths.

The highest-risk client flows are:

1. `profile.initialOnboardingRecord` read/write: currently status-aware, but still uses `runResilientRead`/`runResilientWrite` directly and has local retry in Profile.
2. `dailyLog.quickLog` / manual logging: currently has write recovery, but the idempotency key is still not stable across independent UI retries.
3. `profile`, `target`, `template`, `weight`, and `program phase` writes have been migrated to the operation runner where safe. POST-ARCH-04 closes the remaining template create idempotency gap by replacing `addDoc()` with a deterministic template document id.
4. `billing.entitlement` reads use safe polling and remain an approved Firebase boundary. Realtime `onSnapshot` is prohibited after Firestore watch-stream assertions (`ca9`/`b815`) poisoned the client in StackBlitz/browser QA.
5. Function/API token helpers are documented as approved HTTP boundary exceptions. They may call `getIdToken` directly until a later token-policy refactor is explicitly approved.

ARCH-02 should not migrate repositories yet. It should create the first-class Firebase session controller and preserve current behavior while making session state observable and testable.



## 2026-07-02 — Native Phase 4 backend compatibility checkpoint

Native Phase 4 backend compatibility hardened Firebase HTTP Function origin handling for Capacitor native WebViews. Protected/public submission guards, admin HTTP guards, durable submission rate keys, observability origin handling, and `syncMyAutoLogNow` now preserve native origins such as `capacitor://localhost` where appropriate while keeping Paddle billing under the separate web-only billing origin policy.

2026-08-30 correction: the Android Capacitor v8 WebView origin is `https://localhost` in the checked-in shell configuration. Native-capable Function/observability allowlists and deployment verification therefore cover both iOS `capacitor://localhost` and Android `https://localhost`, while Paddle remains web-only.

No new client Firebase SDK entry points were added. The existing HTTP Function API boundaries remain approved exceptions for token-backed backend calls.

## Inventory method

Searched production source files under `src/` and `functions/` for:

```text
getDoc
getDocs
setDoc
updateDoc
deleteDoc
writeBatch
runTransaction
onSnapshot
enableNetwork
disableNetwork
getIdToken
getIdTokenResult
```

Test files were excluded from migration priority, but the source guard added in this phase tracks production files where direct Firebase/Auth entry points currently exist.

## Firebase/Auth entry-point inventory

| Area | File / function | Firebase/Auth calls | Current wrapper | Classification | Current retry/recovery behavior | UI behavior | Idempotency | Risk | Migration priority |
|---|---|---|---|---|---|---|---|---|---|
| Firebase client bootstrap | `src/lib/firebase/client.js` | `initializeAuth`, `initializeFirestore`, emulator connects | Direct SDK initialization | Infrastructure | No operation retry; initializes app clients once. | No product UI. | Not applicable. | Low | Approved exception; keep outside operation runner. |
| Auth sign-in lifecycle | `src/lib/firebase/auth.js` | `signInWithPopup`, `signInWithRedirect`, `getRedirectResult`, `onAuthStateChanged`, `signOut` | Direct Firebase Auth wrapper | Auth/session operation | Popup-to-redirect fallback exists; auth-state restoration has timeout. | Auth UI handles sign-in result. | Not applicable. | Medium | ARCH-09 token/auth policy follow-up; do not block ARCH-02. |
| Native Google auth bridge | `src/lib/firebase/nativeGoogleAuth.js` | `signInWithCredential` | Native bridge helper | Native auth provider handoff | Phase 2 verified Google-only bridge; returns native Google tokens into Firebase JS Auth. | Auth UI handles native sign-in state through shared auth wrapper. | Not applicable. | Medium; release still requires real-device QA. | Approved Phase 2/4 exception. |
| Session warmup | `src/lib/firebase/sessionWarmupRepo.js` | `currentUser.getIdToken`, `enableNetwork(db)` | Dedicated warmup helper | Infrastructure/session readiness | Success TTL only after token/network warmup; failed warmup has short retry window. | No direct UI. | Not applicable. | High because it defines session readiness but is not central state yet. | ARCH-02. Fold into session controller. |
| App bootstrap critical reads | `src/lib/hooks/useAppBootstrap.js` | Calls stores/repo loaders; calls `recoverAuthenticatedFirebaseSession` | Hook-level orchestration | Critical startup reads + recovery | Degraded bootstrap retry schedule exists separately from warmup. | Can render degraded shell rather than App Recovery. | Not applicable. | High because bootstrap owns recovery outside session controller. | ARCH-02. Move readiness/retry ownership into controller. |
| User profile read | `src/lib/firebase/profileRepo.js` → `getUserProfile` | `getDoc(users/{uid})` | `runResilientRead` | Critical startup/profile read | Read retries/fallback per `criticalReadPolicies.getUserProfile`; no session recovery hook. | Store converts to profile load status. | Not applicable. | Medium-high | ARCH-04/ARCH-08 after runner foundation. |
| User profile bootstrap/create | `src/lib/firebase/profileRepo.js` → `createUserProfile`, `ensureUserProfileBootstrap` | `setDoc(users/{uid})` | `runResilientWrite` | Auth/bootstrap write | Write retries only through generic resilient writer; no session recovery hook. | Auth/bootstrap flow depends on result. | Dedupe by uid in-flight only. | High | ARCH-08, possibly earlier if ARCH-02 finds startup dependency. |
| User profile save | `src/lib/firebase/profileRepo.js` → `saveUserProfile` | `getDoc`, `setDoc` canonical, fallback `setDoc(...merge)` | `runResilientWrite` with internal fallback | User-triggered mutation | Generic write retry; no session recovery hook. Has rules-safe fallback after permission denial. | Mutation failure surfaces through profile UI/store. | In-flight dedupe by payload; not durable idempotency. | High | ARCH-08. |
| User onboarding completion | `src/lib/firebase/profileRepo.js` → `setUserOnboardingCompleted` | `getDoc`, `setDoc` canonical, fallback `setDoc(...merge)` | `runResilientWrite` | Required onboarding mutation | Generic write retry; no session recovery hook. | Onboarding flow depends on success. | In-flight dedupe by uid/completed only. | High | ARCH-08. Baseline snapshot migrated in ARCH-04; root profile onboarding completion remains a future profile write migration. |
| User preferences | `src/lib/firebase/profileRepo.js` → `saveUserPreferences` | `updateDoc(users/{uid})` | `runResilientWrite` | User preference mutation/background sync | Generic write retry; no session recovery hook. | Usually quiet preference sync. | In-flight dedupe by JSON payload. | Medium | ARCH-09 or ARCH-08 depending on profile grouping. |
| User photo URL | `src/lib/firebase/profileRepo.js` → `updateUserPhotoURL` | `setDoc(...merge)`, then `getUserProfile` | `runResilientWrite` + `runResilientRead` | User-triggered mutation | Generic write retry; no session recovery hook. | Profile UI mutation feedback. | In-flight dedupe by url. | Medium | ARCH-08. |
| Auto-log user state | `src/lib/firebase/profileRepo.js` → `saveUserAutoLogState` | `setDoc(...merge)` | `runResilientWrite` | Background/user setting mutation | Generic write retry; no session recovery hook. | Mostly background. | In-flight dedupe by autoLog state. | Medium | ARCH-09. |
| Active target read | `src/lib/firebase/targetRepo.js` → `getActiveTarget` | `getDoc(users/{uid})`, fallback `getDocs(targets)` | `runResilientRead` | Critical startup read | Read retry/fallback; no session recovery hook. | Store exposes target load status. | Not applicable. | High | ARCH-08, with startup policy considered in ARCH-02/03. |
| Macro target save | `src/lib/firebase/targetRepo.js` → `saveMacroTarget` | `getDoc`, `writeBatch` target + user; fallback batch | `runResilientWrite` | User-triggered target mutation | Generic write retry; no session recovery hook. Has rules-safe fallback after permission denial. | Profile/target UI mutation feedback. | In-flight dedupe by target payload; new target doc id per call means no durable idempotency across independent retries. | High | ARCH-08. |
| Onboarding baseline read | `src/lib/firebase/onboardingRepo.js` → `getInitialOnboardingRecordResult` | `getDoc(onboarding_records/initial_profile)` | `readWithFirebaseSession` | Critical/profile read | Migrated in ARCH-04 to typed runner result mapping with session recovery and loaded/missing/failed/invalid states. | Baseline card shows product-safe state. | Not applicable. | Lower after ARCH-04; monitor in QA. | Completed in ARCH-04. |
| Onboarding baseline write | `src/lib/firebase/onboardingRepo.js` → `saveInitialOnboardingRecord` | `getDoc`, `setDoc(initial_profile)` | `writeWithFirebaseSession` | Required onboarding write | Migrated in ARCH-04 to typed runner result mapping with stable `initial_profile` idempotency key and already-applied existing-doc handling. | Onboarding completion depends on success. | Fixed document id gives natural idempotency; unsuccessful runner results throw calm required-write errors. | Lower after ARCH-04; monitor in QA. | Completed in ARCH-04. |
| Onboarding report read | `src/lib/firebase/onboardingRepo.js` → `getOnboardingReport` | `getDoc(onboarding_records/{id})` | `readWithFirebaseSession` | Passive/report read | Migrated in ARCH-04 to typed runner result mapping; non-success results return `null` for the legacy report API. | Report UI keeps legacy null behavior. | Not applicable. | Low-medium after ARCH-04. | Completed in ARCH-04. |
| Today day summary read | `src/lib/firebase/dailyLogs/dailyLogReads.js` → `getDaySummary` | `getDoc(daily_logs/{dayId})` | `runResilientRead` | Critical/passive daily read | Read retry/fallback; store suppresses passive UI errors after emergency fix. No session recovery hook. | Calm cached/empty UI from store. | Not applicable. | Medium-high | ARCH-06. |
| Today/day entries read | `src/lib/firebase/dailyLogs/dailyLogReads.js` → `listDayEntries` | `getDocs(entries)` | `runResilientRead` | Critical/passive daily read | Read retry/fallback; store suppresses passive UI errors. No session recovery hook. | Calm cached/empty UI from store. | Not applicable. | Medium-high | ARCH-06. |
| History summaries read | `src/lib/firebase/dailyLogs/dailyLogReads.js` → `listDailySummariesPage`, `listDailySummaries`, `hasLoggedAtLeastNFoodEntries` | `getDocs(daily_logs)` | `runResilientRead` | Passive screen read / consent gate read | Fallback empty page allowed; no session recovery hook. | Passive UI remains calm after emergency fix. | Not applicable. | Medium | ARCH-06. |
| Quick Log/manual template write | `src/lib/firebase/dailyLogs/dailyLogManualWrites.js` → `logEntryFromTemplate` | `runTransaction` | `writeWithFirebaseSession` | User-triggered mutation | Migrated in ARCH-05 to central write policy/session recovery. | Short user mutation failure toast if exhausted. | Stable `clientActionId` now derives deterministic `fm_log_` entry id; existing entry returns already-applied without summary increment. | Lower after ARCH-05 | Completed ARCH-05. |
| Quick Log/custom entry write | `src/lib/firebase/dailyLogs/dailyLogManualWrites.js` → `logCustomDayEntry` | `runTransaction` | `writeWithFirebaseSession` | User-triggered mutation | Migrated in ARCH-05 to central write policy/session recovery. | Short mutation failure toast if exhausted. | Stable `clientActionId` now derives deterministic `fm_log_` entry id; existing entry returns already-applied without summary increment. | Lower after ARCH-05 | Completed ARCH-05. |
| Daily adjustment write | `src/lib/firebase/dailyLogs/dailyLogAdjustments.js` → `upsertDayAdjustment` | `runTransaction` | `runResilientWrite` | User-triggered mutation | Generic write retry; no session recovery hook. | Adjustment mutation failure may surface to user. | Uses fixed adjustment entry id, naturally idempotent for a day. | Medium-high | ARCH-05 or ARCH-06 boundary; migrate with daily writes. |
| Daily entry delete | `src/lib/firebase/dailyLogs/dailyLogDeletes.js` → `deleteDayEntry` | `runTransaction` | `runResilientWrite` | User-triggered mutation | Generic write retry; no session recovery hook. | Delete failure may surface to user. | Entry id fixed; retry after delete currently throws if entry no longer exists, so already-applied handling is missing. | High | ARCH-05/ARCH-06 daily write policy. |
| Auto-log slot range read | `src/lib/firebase/dailyLogs/dailyLogAutoLog.js` → `listAutoLogSlotsForDayRange` | `getDocs(auto_log_slots)` | `runResilientRead` | Background maintenance read | Read retry only; no session recovery hook. | Background. | Not applicable. | Medium | ARCH-09. |
| Auto-log entry create | `src/lib/firebase/dailyLogs/dailyLogAutoLog.js` → `createAutoLogEntryForSlot` | `runTransaction` | `runResilientWrite` | Background mutation | Generic write retry; no session recovery hook. Slot key provides natural idempotency. | Background. | Stronger than manual because entry id/slot key is stable. | Medium | ARCH-09. |
| Auto-log batch create | `src/lib/firebase/dailyLogs/dailyLogAutoLog.js` → `createAutoLogEntriesForDayBatch` | direct `getDoc`, `writeBatch.commit()` inside helper | Called by `reconcileAutoLogEntries` path | Background mutation | Some operations occur outside direct resilient wrapper inside helper; caller-level behavior needs review in migration. | Background. | Slot key stable, but batch helper has mixed direct read/write steps. | High | ARCH-09. |
| Template list | `src/lib/firebase/templateRepo.js` → `listTemplates` | `getDocs(templates)` | `runResilientRead` | Passive screen read | Read retry/fallback; no session recovery hook. | Calm UI after emergency passive-read cleanup. | Not applicable. | Medium | ARCH-07. |
| Template create | `src/lib/firebase/templateRepo.js` → `createTemplate` | `addDoc(templates)` | `runResilientWrite` | User-triggered mutation | Generic write retry; no session recovery hook. | Mutation feedback. | `addDoc` creates new id per action; no durable idempotency. | High | ARCH-07. |
| Template update | `src/lib/firebase/templateRepo.js` → `updateTemplate` | pre-read `getDoc`, `updateDoc` | `runResilientRead` + `runResilientWrite` | User-triggered mutation | Generic retry; no session recovery hook. | Mutation feedback. | Stable template id, safe to retry update. | Medium | ARCH-07. |
| Template delete | `src/lib/firebase/templateRepo.js` → `deleteTemplate` | `deleteDoc` | `runResilientWrite` | User-triggered mutation | Generic retry; no session recovery hook. | Mutation feedback. | Delete retry can fail if already deleted; no already-applied result contract. | Medium-high | ARCH-07. |
| Weight save/list | `src/lib/firebase/weightLogRepo.js` | `setDoc(weight_logs/{dayId})`, `getDocs(weight_logs)` | `runResilientWrite` / `runResilientRead` | User mutation + insights read | Generic retry; no session recovery hook. | Profile/Insights feedback. | Save is naturally idempotent by day id. | Medium | ARCH-08. |
| Program phase save/list | `src/lib/firebase/programPhaseRepo.js` | `getDoc`, `setDoc`, `getDocs` | `runResilientWrite` / `runResilientRead` | Profile/simulator mutation + insights read | Generic retry; no session recovery hook. | Profile/Simulator feedback. | Phase id deterministic from start/type/target unless overridden. | Medium | ARCH-08. |
| Billing entitlement read | `src/lib/firebase/billingRepo.js` → `getPremiumEntitlement` | direct `getDoc(entitlements/premium)` | No resilient wrapper | Premium/entitlement read | No shared retry/recovery/fallback. | Billing/premium gating may react differently from other reads. | Not applicable. | High | ARCH-09. |
| Billing entitlement polling | `src/lib/firebase/billingRepo.js` → `observePremiumEntitlement` | direct `getDoc` on a timed poll | Temporary polling compatibility wrapper | Premium/entitlement read polling | Avoids Firestore watch stream/listen transport after `ca9`/`b815` assertion loops; poll failures go to caller and retry on a short recovery delay. | Premium UI/gating keeps previous entitlement state. | Not applicable. | Medium-high | ARCH-09. Migrate to runner read policy later. |
| Paddle function calls | `src/lib/firebase/paddleBilling.js` | `auth.currentUser.getIdToken`, `fetch` | Direct token + HTTP helper | User-triggered API mutation | No session controller/token policy. | Human error strings returned to premium UI. | Server creates customer profiles and portal sessions. | Medium | ARCH-09 token/API policy. |
| Account deletion Functions API | `src/features/account/lib/accountDeletionApi.js` | dynamic Firebase client import, `getIdToken`, `fetch` | Direct token + HTTP helper | User-triggered account API + passive status | Handles preview-origin transport messages; no central token policy. | Human error strings returned to UI. | Server authoritative. | Medium | ARCH-09 token/API policy. |
| Public feedback API | `src/features/public/lib/publicSubmissionApi.js` | optional `getIdToken`, `fetch` | Direct token + HTTP helper | Public/user API mutation | No central token policy; contact does not require auth, feedback does. | Human error strings returned to UI. | Server rate-limit authoritative. | Medium | ARCH-09 token/API policy. |
| Backend Paddle webhook transaction | `functions/index.js` → `markPaddleWebhookEventProcessingStarted` | Admin `db.runTransaction` | Backend admin SDK | Server infrastructure | Server-side transaction/idempotency. Not part of client session controller. | Backend response/logging. | Webhook event id idempotency. | Low | Approved exception; document separately. |
| Backend public submission rate limit | `functions/index.js` → `enforceDurableSubmissionRateLimit` | Admin `db.runTransaction` | Backend admin SDK | Server infrastructure | Server transaction; not part of client operation runner. | Returns 429 human copy. | Rate doc id deterministic. | Low | Approved exception; document separately. |

## Approved temporary exceptions

These files are allowed to keep direct Firebase/Auth SDK calls until their assigned architecture phase migrates them or confirms they should stay direct:

| File | Why it is temporarily allowed | Phase owner |
|---|---|---|
| `src/lib/firebase/client.js` | Firebase client initialization and emulator setup must stay low-level. | Permanent infrastructure exception. |
| `src/lib/firebase/auth.js` | Auth sign-in/out/observer wrapper is a boundary around Firebase Auth. Token/readiness policy may subscribe to it later. | ARCH-09 for auth/token policy review. |
| `src/lib/firebase/sessionWarmupRepo.js` | Existing emergency warmup/recovery helper must remain until folded into the session controller. | ARCH-02. |
| `src/lib/hooks/useAppBootstrap.js` | Existing degraded bootstrap recovery remains until the session controller owns lifecycle retry. | ARCH-02. |
| `src/lib/firebase/*Repo.js` and `src/lib/firebase/dailyLogs/*.js` | Existing repos are the migration targets. They may keep direct SDK calls while wrapped by current resilient helpers until their assigned phase. | ARCH-04 through ARCH-09. |
| `src/lib/firebase/billingRepo.js` | Entitlement read/polling is currently outside the wrapper and is explicitly identified as a migration target. Realtime `onSnapshot` is temporarily prohibited after FIRESTORE-48. | ARCH-09. |
| `src/lib/firebase/paddleBilling.js`, `src/features/account/lib/accountDeletionApi.js`, `src/features/public/lib/publicSubmissionApi.js` | Function/API helpers need a token policy wrapper, but should not be changed before session/runner foundation exists. | ARCH-09. |
| `functions/index.js` | Backend Admin SDK operations run in Cloud Functions and are not client Firebase session operations. | Permanent backend exception, but keep documented. |
| Test files | Tests may mock direct Firebase SDK APIs. | Permanent test exception. |

## Migration priority

| Priority | Phase | Operations | Why |
|---|---|---|---|
| P0 | ARCH-02 | Session warmup + bootstrap readiness | Must create a single source of truth for Firebase session state before migrating repos. |
| P0 | ARCH-03 | Operation result contracts | Every migration needs typed `success`, `missing`, `unavailable`, `rejected`, and write `already-applied` results. |
| P1 | ARCH-04 | Profile/onboarding baseline read/write | This is the user-visible proof path for existing setup records and has already exposed false-missing/degraded issues. |
| P1 | ARCH-05 | Quick Log/manual daily log writes | Completed: migrated to operation runner with stable `clientActionId`, deterministic entry ids, and already-applied/no-double-count transaction behavior. |
| P2 | ARCH-06 | Today/History reads | These are high-frequency passive reads and should inherit central stale-data/self-healing policy. |
| P2 | ARCH-07 | Meals/templates | Template create/delete can duplicate/fail under retry because create uses `addDoc` and delete lacks already-applied handling. |
| P3 | ARCH-08 | Targets/profile/weight/program phase writes | Important profile/product state, but lower frequency than food logging. |
| P3 | ARCH-09 | Auto-log, entitlements, listeners, APIs | Background/listener/token surfaces require policy support but should wait until core runner is stable. |
| P4 | ARCH-10 | Cleanup/source guards/docs | Remove obsolete local recovery once migrations prove equivalent or better behavior. |

## Risk list

| Risk | Current evidence | Impact | Assigned phase |
|---|---|---|---|
| Half-ready Firebase session | Warmup, bootstrap, profile retry, and write recovery all own different pieces of recovery. | Features can fire operations while Firebase is degraded. | ARCH-02. |
| Read contract inconsistency | Reads return raw values, `null`, fallback values, or custom status objects depending repo/store. | Screens/stores keep inventing loaded/missing/failed handling. | ARCH-03 then ARCH-04/06. |
| Write recovery inconsistency | Only manual daily log writes currently pass a recover hook. | Other user mutations can still fail from stale session. | ARCH-03 then ARCH-07/08/09. |
| Durable idempotency gap | Manual logging now uses stable `clientActionId` and deterministic `fm_log_` entry ids after ARCH-05. Adjustment/delete/template writes still need already-applied policy review in later phases. | Manual Quick Log/custom logging duplicate risk is reduced; remaining write surfaces are tracked by their assigned phases. | ARCH-07 to ARCH-09 follow-up for non-manual writes. |
| Delete already-applied gap | Deletes throw when entry/template is already gone. | Retry after uncertain commit can report failure even when desired state exists. | ARCH-05/07. |
| Entitlement polling bypass | Billing repo uses direct `getDoc` polling after FIRESTORE-48 removed the realtime watch listener. | Premium gating is safer than watch-stream listener transport but still outside central runner policy. | ARCH-09. |
| Token API bypass | Function helpers call `getIdToken` directly. | API calls do not share token refresh/readiness semantics. | ARCH-09. |
| Over-retrying real rules errors | Current write classifier can treat `permission-denied` as recoverable. | Real schema/rules bugs can be delayed by retry. | ARCH-03. |

## Recommended ARCH-02 scope

ARCH-02 should create the session controller foundation only. It should not migrate repo operations yet.

### ARCH-02 in scope

- Add `src/lib/firebase/sessionController.js`.
- Define first-class status values:
  - `starting`
  - `auth-ready`
  - `firestore-ready`
  - `degraded`
  - `recovering`
  - `offline`
- Centralize:
  - token warmup through current Firebase user
  - `enableNetwork(db)` warmup
  - online/offline event handling
  - visibility resume handling
  - retry budget and backoff state
  - diagnostics/reason codes
  - subscription API for status changes
- Keep current `sessionWarmupRepo` and `useAppBootstrap` behavior in place initially, but make them call or mirror the controller where safe.
- Add unit tests for status transitions, success/failure warmup, offline/online, visibility recovery, and retry budget.

### ARCH-02 out of scope

- Do not migrate `dailyLogManualWrites`, `profileRepo`, `targetRepo`, `templateRepo`, API helpers, or other remaining Firebase surfaces until their assigned ARCH phase. `onboardingRepo` baseline read/write migration is now completed by ARCH-04. `billingRepo` has a narrow FIRESTORE-48 emergency stabilization only: remove Firestore realtime listener/watch transport and keep entitlement polling until ARCH-09.
- Do not remove existing emergency recovery code yet.
- Do not change UI behavior except for invisible diagnostics/state plumbing required by the controller tests.
- Do not change Firestore rules.

## Source guard introduced in ARCH-01

Added `scripts/check-firebase-entrypoints.mjs` and package script `readiness:firebase-entrypoints`.

The guard is intentionally permissive for ARCH-01: it fails only when a new production file introduces direct Firebase/Auth operation calls outside the currently inventoried/approved files. POST-ARCH-04 tightened the guard so production client code cannot import the full Firestore SDK or use `onSnapshot`; approved repo/service boundary files are listed explicitly.

## ARCH-01 exit criteria

- [x] Firebase/Auth entry points mapped.
- [x] Operation type classified.
- [x] Current wrapper/retry/recovery behavior documented.
- [x] UI behavior and idempotency risks documented.
- [x] Migration priority table created.
- [x] Approved temporary exceptions documented.
- [x] Source guard introduced for new direct entry-point files.
- [x] Recommended ARCH-02 scope documented.

## Next phase

Proceed to **ARCH-02 — Session controller foundation** only after ARCH-01 is accepted.


## ARCH-02 follow-up status

ARCH-02 completed the session-controller foundation recommended by this inventory. The source guard now allows `src/lib/firebase/sessionController.js` as the central client session-readiness module. Existing repo operation surfaces remain migration targets for ARCH-04 through ARCH-09; they were not migrated in ARCH-02.

## ARCH-03 follow-up status

ARCH-03 completed the operation-runner foundation. `readWithFirebaseSession()` and `writeWithFirebaseSession()` are available for phased migrations, but production repositories were intentionally not migrated in ARCH-03.

## ARCH-04 follow-up status

ARCH-04 migrated the onboarding baseline read/write path in `src/lib/firebase/onboardingRepo.js` onto the operation runner. ARCH-05 migrated Quick Log/manual daily-log template and custom writes. Remaining profile root writes, target writes, daily reads, template operations, adjustment/delete/auto-log writes, entitlements, listeners, APIs, and background maintenance remain assigned to ARCH-06 through ARCH-09.

## FIRESTORE-49 client SDK stabilization note

As of FIRESTORE-49, production client Firestore imports under `src/` use `firebase/firestore/lite` instead of the full Firestore SDK. This is an emergency stabilization layer to avoid full-SDK watch/listen transport assertion loops (`ca9` / `b815`) seen during staging QA. The inventory classification and migration phases still apply; the transport boundary is now Lite for client reads/writes unless a future phase deliberately reintroduces a realtime listener with tests and a product reason.


## 2026-06-04 update — ARCH-06 through ARCH-10 combined pass

After Firestore Lite stabilization restored core app behavior, the remaining Firebase client operation roadmap was completed in one controlled pass. Today/History reads, Meals/templates, targets/profile writes, auto-log maintenance, billing entitlement polling, and cleanup documentation now use or preserve the centralized Firebase session/operation architecture where safe. Passive auto-log checkpoint persistence was intentionally moved to client-local maintenance state because the deployed user-root Firestore rules rejected the passive checkpoint write and produced noisy 403 console output.


## POST-ARCH-04 audit remediation update

POST-ARCH-04 reclassified completed repository migrations as approved migrated Firebase boundaries rather than pending migration targets. The source guard now also blocks production client imports from `firebase/firestore` and blocks production `onSnapshot` usage. Client reads and writes must stay on `firebase/firestore/lite` unless a future approved phase deliberately reintroduces realtime listeners with tests and a product reason.

POST-ARCH-04 also fixed the remaining ARCH-07 gap: template creation now uses a stable client action id and deterministic `fm_template_...` document id instead of `addDoc()`, so retrying an uncertain saved-meal create operation does not create duplicate template documents.

## 2026-06-26 recent-work Firebase/API boundary inventory repair

The recent-work audit confirmed that the source guard detected approved Firebase/API boundary files that were present in the current repository but not yet recorded in the allowlist. This follow-up updates the inventory and guard only; it does not move Firebase calls into new layers and does not change runtime behavior.

| File | Classification | Deployment impact |
|---|---|---|
| `src/features/admin/adminApi.js` | Admin-only HTTP Function token boundary. | No deploy required from this doc/guard update. |
| `src/features/assisted-entry/scannerApi.js` | Assisted-entry scanner HTTP Function token boundary. | No deploy required from this doc/guard update. |
| `src/lib/firebase/adminClaims.js` | Admin custom-claims token boundary. | No deploy required from this doc/guard update. |
| `src/lib/firebase/autoLogServerSync.js` | Auto-log server sync HTTP Function token boundary. | No deploy required from this doc/guard update. |
| `src/lib/firebase/foodImageRepo.js` | Approved food-image Storage/Firestore persistence boundary. | No deploy required from this doc/guard update. |
| `src/lib/firebase/usageQuotaApi.js` | Usage quota HTTP Function token boundary. | No deploy required from this doc/guard update. |
| `src/lib/firebase/welcomeEmail.js` | Welcome-email HTTP Function token boundary. | No deploy required from this doc/guard update. |

The guard still fails for any new direct Firebase/Auth production file that is not documented here and still blocks production client `onSnapshot` usage and full Firestore SDK imports.

