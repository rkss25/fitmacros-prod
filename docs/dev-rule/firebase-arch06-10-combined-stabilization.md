# Firebase Architecture ARCH-06 through ARCH-10 Combined Stabilization

Date: 2026-06-04
Status: implemented as one controlled pass after Firestore Lite emergency stabilization

## Scope

This pass intentionally combines the remaining roadmap phases after the Firestore Lite package restored core app behavior:

- ARCH-06 — Today and History reads
- ARCH-07 — Meals/templates
- ARCH-08 — Targets/profile writes
- ARCH-09 — Auto-log, entitlements, preferences, listeners, APIs
- ARCH-10 — Validation, cleanup, docs, and release package

The goal was not to redesign the app. The goal was to finish routing Firebase client operations through the centralized session/operation foundation where it is safe, remove remaining noisy console/UI failures, and keep the recovered Firestore Lite behavior stable.

## Remaining live issues addressed

### Manifest syntax noise

`public/manifest.webmanifest` was verified as valid JSON and `pwa:validate` passes. The likely cause of the browser warning was a stale development service-worker/cache response from prior broken sessions. The service worker is already unregistered in non-production builds and the runtime validation remains green.

### Firestore permission-denied noise from auto-log maintenance

The remaining visible Firestore console noise came from passive auto-log maintenance writing `users/{uid}.autoLog` through `saveUserAutoLogState`. This is not a user-triggered mutation and should not create a loud Firestore commit loop.

The auto-log maintenance checkpoint is now stored as client-local maintenance state and merged into the in-memory profile snapshot when available. User-visible food logging, saved meals, targets, onboarding, and profile data remain Firestore-backed. Auto-log entry writes themselves remain Firestore-backed and idempotent through slot documents and daily log entries.

### Firestore Lite SDK warnings

The Firebase client now sets the Firestore SDK log level to `silent` unless explicit debug logging is requested. Application diagnostics still go through fitmacros observability helpers, but low-level SDK request bodies and raw permission wording should not flood the normal QA console.

## Architecture migrations completed

### ARCH-06 — Today and History reads

`src/lib/firebase/dailyLogs/dailyLogReads.js` now uses:

- `readWithFirebaseSession`
- `FIREBASE_READ_PRIORITY`
- `FIREBASE_STALE_DATA_POLICY`
- `unwrapFirebaseReadResult`

The public repo API remains unchanged. Screens and stores still receive `null`, arrays, or page objects instead of raw operation result objects.

### ARCH-07 — Meals/templates

`src/lib/firebase/templateRepo.js` now uses:

- `readWithFirebaseSession` for template listing and pre-update reads
- `writeWithFirebaseSession` for create/update/delete
- product-safe write result assertions

The Meals UI and template math were not changed.

### ARCH-08 — Targets/profile writes

The following repos now use the centralized operation runner for their public read/write operations:

- `src/lib/firebase/profileRepo.js`
- `src/lib/firebase/targetRepo.js`
- `src/lib/firebase/programPhaseRepo.js`
- `src/lib/firebase/weightLogRepo.js`

Profile onboarding baseline work from ARCH-04 remains intact. Auto-log checkpoint persistence was intentionally moved out of Firestore user-root writes because it is passive maintenance metadata and was causing rules/noise failures.

### ARCH-09 — Auto-log, entitlements, preferences, listeners, APIs

The following were stabilized:

- `src/lib/firebase/dailyLogs/dailyLogAutoLog.js`
- `src/lib/firebase/dailyLogs/dailyLogAdjustments.js`
- `src/lib/firebase/dailyLogs/dailyLogDeletes.js`
- `src/lib/firebase/billingRepo.js`
- `src/lib/firebase/profileRepo.js` preferences and auto-log maintenance state

Billing remains polling-based instead of realtime `onSnapshot`, preserving the Firestore Lite watch-stream avoidance.

Account deletion passive CORS suppression from the Firestore Lite emergency package remains preserved.

### ARCH-10 — Validation and release cleanup

Documentation and changelog were updated. Guard commands that do not require dependency installation were run locally in this environment. Full dependency-based validation should be rerun in StackBlitz/Vercel because this package intentionally remains no-lockfile for StackBlitz install stability.

## Architecture rules preserved

- No simulator math changes.
- No billing redesign.
- No ads or analytics redesign.
- No UI redesign.
- Bottom nav behavior was not touched.
- Core food logging math was not changed.
- Firestore rules were not changed in this pass.
- Product UI should not show passive Firebase failure banners.

## Follow-up watch list

- If deployed rules are later updated to allow a dedicated private auto-log checkpoint document, auto-log checkpoint state can be moved from local storage to `users/{uid}/private/auto_log_state` or a similarly scoped path.
- The remaining Functions token helpers are intentionally left as direct HTTP/Auth boundaries; they are not Firestore client operations.
- If `manifest.webmanifest` syntax warnings continue after a fresh browser profile or service-worker reset, inspect the actual network response body for `/manifest.webmanifest` to confirm whether an old HTML shell is being served by cache or hosting.


## POST-ARCH-04 follow-up

POST-ARCH-04 completed the cleanup items found after the combined ARCH-06 through ARCH-10 pass. Template creation now uses deterministic document ids for retry-safe idempotency, template transaction failures route through the shared toast layer instead of inline composer error UI, passive profile diagnostics are gated behind explicit debug configuration, obsolete compatibility/dead UI files were removed, and the Firebase entry-point guard now blocks full Firestore SDK imports and production `onSnapshot` usage.
