# M-PWA-05D — Offline Recovery Reload Consistency

## Status

Implemented on 2026-06-06 as a stabilization follow-up to M-PWA-05C.

## Problem verified from live QA

Android and iOS installed PWAs were still not following the same offline recovery flow:

- Android reached the React runtime recovery screen, disabled Reload while offline, then left the recovery state automatically when connection returned.
- iOS reached the static service-worker fallback, showed Reload as enabled while offline, and the action did not reliably recover after reconnection.

## Why Android and iOS can enter different technical paths

The product flow is the same, but the technical fallback path can differ:

- Android Chrome often restores the cached navigation/app shell first, so React mounts and shows `RuntimeFallbackScreen`.
- iOS installed PWA can fail to restore the React shell while offline, especially after service-worker/cache/update lifecycle changes. In that case React never mounts, so the service worker serves `public/offline.html` as the last-resort fallback.

This means both surfaces must follow the same approved offline recovery contract even though one is React and one is static HTML.

## Change summary

### React recovery path

`src/app/App.jsx` now latches startup offline recovery once it is reached. Restoring connection no longer automatically moves the user out of the recovery screen. The user must tap `Reload`.

`src/components/system/RuntimeFallbackScreen.jsx` keeps startup-offline issues on the offline recovery surface even after the device comes online, enabling Reload only when online.

### Static fallback path

`public/offline.html` now performs a real app-origin connection probe before enabling Reload. It does not automatically navigate when connection returns. Once the probe succeeds, the user taps Reload and the fallback navigates to `/today` with a cache-busted recovery marker.

## Approved offline recovery flow

1. Launch offline.
2. Show one centered offline recovery surface.
3. Keep `Reload` disabled while connection is not verified.
4. When connection is restored, enable `Reload` but do not auto-reload.
5. User taps `Reload`.
6. App performs a cache-busted recovery navigation.
7. If an update mismatch remains, the online update recovery screen can appear.
8. If recovery succeeds, user enters Today.

## Explicitly not changed

- No offline writes.
- No queued sync.
- No service-worker cache expansion.
- No Firebase rules or data-contract changes.
- No package changes.
- No food logging, macro math, simulator, billing, ads, analytics, onboarding, profile, nav, or bottom-nav behavior changes.
