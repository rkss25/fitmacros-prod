# Global viewport diagnostics

Status: diagnostic-only instrumentation for the unresolved cross-platform web/PWA viewport defect.

## Purpose

This probe exists to identify the first rendered layer that becomes shorter than the usable browser/PWA viewport. It does not change viewport ownership, application height, safe-area values, Bottom Nav spacing, Preview spacing, or native layout behavior.

The instrumentation is mounted in the root layout above the Production-versus-Modernization-Preview split. The web implementation is opt-in. The shared/native implementation is a no-op.

## Enable

Open any fitmacros web route once with:

`?viewportDebug=1`

This enables the on-screen diagnostic overlay and persists the setting in local storage so an installed PWA can be closed and reopened while the probe remains active.

For capture without the visible overlay, use:

`?viewportDebug=silent`

To disable and clear the persisted setting, use:

`?viewportDebug=0`

## Evidence captured

The probe records geometry only. It does not record page text, user-entered values, Firebase data, authentication tokens, or domain data.

Each snapshot includes:

- `window.innerHeight` / `outerHeight`
- `window.visualViewport` height, offsets and scale when available
- document client and scroll dimensions
- body and `#root` bounds
- the immediate Expo/React root child bounds
- Production authenticated shell, route-content and ContentFrame bounds
- Modernization Preview root, screen-shell and scroll-container bounds
- ancestor chains from the app shell back to `#root`
- large viewport-sized descendants and detected scroll containers
- resolved safe-area/app-safe-area values
- standalone/display-mode state
- root standalone/theme attributes
- launch, resize, orientation, scroll, resume/focus, visibility, display-mode and relevant DOM/root-attribute changes

The probe intentionally does not choose a "correct" height. It records competing browser/runtime measurements so the actual shortening layer can be identified from runtime evidence.

## Export

When browser developer tools are available:

`window.__FITMACROS_VIEWPORT_DIAGNOSTICS__.exportJson()`

returns the retained diagnostic snapshots as JSON.

The in-page overlay is provided specifically so real-device/PWA screenshots can still provide useful evidence when remote developer tools are inconvenient.

## Evidence boundary

Source tests only prove that the probe is mounted and captures the required signals without mutating viewport geometry. They do not prove the viewport defect is fixed. The defect remains open until real runtime evidence identifies the shortening layer and a separate corrective delivery passes the required platform/runtime checks.
