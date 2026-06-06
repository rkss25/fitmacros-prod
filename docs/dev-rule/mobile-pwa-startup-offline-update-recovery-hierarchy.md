# M-PWA-05B — Startup Offline / Update Recovery Hierarchy

Date: 2026-06-06

## Scope

This emergency stabilization patch corrects the startup order for installed/mobile PWA offline and deployment-update recovery states.

## Verified issue

Live iOS installed-PWA QA showed the app could mix startup loading, offline state, deployment update recovery, and global toasts. This created a confusing sequence where the loader could appear while already offline, the update-needed recovery screen could appear before the user had connection, and the offline toast could stack over a blocking recovery card.

## Product hierarchy

1. Blocking startup/recovery state owns the screen.
2. Offline startup/recovery wins before update-needed copy.
3. Update-needed copy appears only while online.
4. Passive system toasts mount only after the authenticated app shell is entered.
5. User-initiated failures may still show concise toast feedback.

## Toast master copy

The high-level passive system toast messages are now limited to concise one-sentence notices:

- `You are currently offline.`
- `A newer version is available.`

User-initiated action failures continue to use existing concise messages such as `Save failed.`, `Log failed.`, and `Delete failed.`

## Implementation notes

- `src/lib/network/networkStatus.js` now initializes from `navigator.onLine` instead of assuming online before verification.
- `src/app/App.jsx` bypasses the startup loader when startup is already blocked by offline state.
- `src/app/App.jsx` clears queued feedback while blocking startup/recovery is active.
- `NetworkStatusBanner` remains gated until after the authenticated app shell is entered.
- `NetworkStatusBanner` does not surface update-available toasts while offline.
- `RuntimeFallbackScreen` uses offline-first copy when offline and concise update copy only while online.
- Toast top placement now uses the shared header offset without double-counting the iOS safe-area top inset.
- Passive Today/History offline read errors normalize to the shared offline state and are cleared instead of creating duplicate error toasts.

## Out of scope

- No offline writes.
- No queued sync.
- No service-worker cache expansion.
- No Firebase rules or data contract changes.
- No package dependency changes.
- No food logging, macro math, simulator, billing, ads, analytics, onboarding, profile, nav redesign, or toast visual redesign.
