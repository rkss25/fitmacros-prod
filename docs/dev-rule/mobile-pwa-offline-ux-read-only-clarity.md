# M-PWA-04 — Offline UX v1, Read-Only Clarity, No Queued Writes

Date: 2026-06-06

## Scope

This phase clarifies the current offline product contract without adding offline food logging, queued writes, background replay, Firebase rule changes, or a new notification surface.

The app remains a shell-resilient PWA: it can reopen cached app assets or the branded offline fallback, but live food logging and account data still require a connection.

## Root cause

The existing offline foundation was intentionally conservative, but two pieces of copy/behavior could be misread as queued-write support:

- the network error helper said `Your action will continue when the connection returns.`;
- `runResilientWrite` waited for the browser to come back online before running a write action.

That behavior was not a durable offline sync queue, but it still created the wrong product expectation for M-PWA-04. Offline write sync is a future major architecture phase and should not be implied by v1 offline UX.

## Implementation

### Shared offline toast copy

The shared toast master now uses calm read-only offline copy:

`You’re offline. Live changes need connection.`

This keeps offline state inside the existing global toast system and avoids inline Firestore error surfaces.

### User-facing network error copy

Offline network failures now resolve to:

`You’re offline. Connect and try again.`

This removes the previous queued-action implication.

### Write behavior while offline

`runResilientWrite` now fails fast when the browser is known offline instead of waiting for an online event and then replaying the write action. This is deliberate for M-PWA-04:

- no queued writes;
- no passive replay;
- no promise that food logs will continue later;
- user-triggered writes require connection.

Transient recoverable errors while online still use the existing retry/recovery behavior.

### Offline fallback copy and validation

`public/offline.html` now explicitly says live food logging/account data need connection and that nothing is queued while offline.

`npm run pwa:validate` now guards this offline fallback copy so future changes do not accidentally imply offline write support.

## Architecture placement

- Shared offline toast copy belongs in `src/stores/uiStore.helpers.js`, the one toast master.
- Offline network failure copy belongs in `src/lib/network/networkErrors.js`, the shared network error normalizer.
- Offline write blocking belongs in `src/lib/network/resilientFirestore.js`, the shared write runner.
- Static offline fallback copy belongs in `public/offline.html`.
- The guard belongs in `scripts/validate-pwa-assets.mjs`, where PWA shell/offline asset contracts are validated.

## Manual QA

After deployment, test these scenarios:

1. Turn off network and launch the installed PWA.
   - Expected: cached shell or offline fallback appears.
   - Expected: copy does not promise offline food logging.

2. While logged in, turn off network on Today or Quick Log.
   - Expected: shared warning toast says `You’re offline. Live changes need connection.`
   - Expected: no ugly inline Firestore errors appear.

3. Try to save/log while offline.
   - Expected: action does not queue silently.
   - Expected: user is asked to reconnect/try again.
   - Expected: no duplicate food log appears after reconnect unless the user explicitly logs again.

4. Reconnect and perform the action again.
   - Expected: normal online write behavior resumes.

5. Open `offline.html` directly or simulate navigation fallback.
   - Expected: fallback says cached shell can reopen, live data needs connection, and nothing is queued while offline.

## Not changed

- No offline write queue.
- No background sync.
- No IndexedDB mutation queue.
- No Firebase rules/data contract change.
- No service-worker caching expansion to authenticated data.
- No new notification/banner family.
- No food logging, Quick Log, Meals/templates, simulator, macro math, billing, ads, analytics, onboarding, profile, nav, or bottom-nav behavior change.
- No package/dependency change.
