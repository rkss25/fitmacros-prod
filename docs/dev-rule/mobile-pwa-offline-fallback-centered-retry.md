# M-PWA-04B — Offline Fallback Centered Retry Alignment

Date: 2026-06-06

## Scope

This patch refines the static offline fallback page after live iOS installed-PWA QA showed that the fallback looked like a large separate notification panel near the top of the screen.

The React app and shared toast layer may not be available when `public/offline.html` is shown, so the fallback cannot use the actual `ToastNotice` component. Instead, the static page now follows the same compact product direction: centered, safe-area aware, concise, and action-oriented.

## Root cause

`public/offline.html` is served by the service worker when the cached app shell cannot be opened while offline. Because this happens before React is loaded, it is outside `GlobalFeedbackLayer` and `feedbackToastMaster`.

The previous static fallback used `min-height: 100%`, a wide card, and a large modal-like layout. On iOS installed PWA, that could appear too high and too visually heavy compared with the toast master direction.

## Implementation

### Centered safe-area fallback

The fallback now uses:

- `min-height: 100vh` and `min-height: 100dvh`;
- safe-area-aware padding through `env(safe-area-inset-*)`;
- a narrower, more compact card;
- smaller copy and button sizing.

This keeps the offline fallback visually centered across mobile installed PWA contexts without adding screen-specific app-shell hacks.

### Retry action behavior

The Retry button now checks connection state before reopening the app:

- while still offline, it updates the status text instead of doing a silent reload;
- when connection is available, it verifies the app origin by fetching `manifest.webmanifest` with `cache: no-store`;
- after a successful check, it opens `/today?source=offline_retry`.

The page also listens for browser `online` and `offline` events and updates the status copy.

### Validation guard

`npm run pwa:validate` now checks that the offline fallback:

- keeps the no-queued-writes copy;
- uses dynamic viewport height;
- respects safe-area insets;
- keeps a functional retry flow.

## Architecture placement

- Static fallback UI belongs in `public/offline.html` because React may not be available.
- The validation guard belongs in `scripts/validate-pwa-assets.mjs` with the other PWA shell checks.
- The in-app offline state remains owned by `feedbackToastMaster` and the global toast layer.

## Manual QA

After deployment:

1. Open the installed iOS PWA once online so the service worker is active.
2. Turn off network.
3. Relaunch or refresh into the offline fallback.
4. Confirm the fallback card is centered and compact, not pinned to the top.
5. Tap Retry while still offline.
   - Expected: the button checks and shows a still-offline status.
6. Reconnect.
   - Expected: status updates that connection is restored.
7. Tap Retry again.
   - Expected: fitmacros reopens on Today.

## Not changed

- No offline writes.
- No background sync.
- No service-worker caching expansion.
- No new React notification/banner family.
- No Firebase rules/data contract changes.
- No package/dependency changes.
- No food logging, Quick Log, Meals/templates, simulator, macro math, billing, ads, analytics, onboarding, profile, nav, or bottom-nav behavior changes.
