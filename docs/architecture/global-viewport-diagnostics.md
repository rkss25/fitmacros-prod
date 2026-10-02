# Global viewport diagnostics

Status: instrumentation retained after the 2026-10-02 installed-iOS-PWA viewport corrective was accepted on real-device runtime evidence.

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

Source tests prove only that the probe is mounted, captures the required signals, and does not itself mutate viewport geometry. Runtime acceptance remains a separate evidence class.

For the 2026-10-02 corrective, that runtime evidence now exists for the reproduced environment: normal mobile browser mode remained full-height, and real-device installed-iOS-PWA screenshots after commit `77c66fcb39bf5aacd3942b50406677e57f6d5fe8` showed both Production and Modernization Preview reaching the bottom of the standalone display without the previous exposed strip. The reproduced iOS standalone viewport defect is therefore closed.

This does not convert source isolation into Android runtime evidence. Android/non-iOS paths remain protected by the scoped implementation and source contracts, but Android standalone device validation should still be treated as a separate runtime check when that platform is exercised.

## 2026-10-02 corrective runtime

Real-device comparison showed normal mobile browser mode filling its usable content viewport correctly while the installed iOS PWA still exposed a bottom strip matching the device's top safe-area height. Repository history also confirmed an earlier iOS standalone failure mode where launch-time `window.innerHeight` could be shorter than the physical standalone display.

The corrective runtime now sits beside this probe, above the Production/Modernization Preview split. It is intentionally narrower than the retired mobile viewport hook:

- normal browser mode is unchanged;
- Android/non-iOS standalone mode is unchanged;
- only installed iOS PWA mode publishes a pixel `--app-height`;
- the height is the largest reliable current signal from `window.innerHeight`, visual viewport extent, document client height, and the orientation-aware screen height;
- the runtime rechecks after launch settling, resize, orientation, page-show, focus/resume, visibility restore, and visual-viewport changes;
- `+html.tsx` consumes that value only under `data-ios-standalone-viewport='true'`, extending html/body/#root to the resolved full standalone height.

The probe remains observation-only. Its snapshots can still be used if this class of regression reappears, but the reproduced iOS standalone issue no longer requires further diagnosis: live post-deployment screenshots confirmed the application surface now reaches the full standalone display in both Production and Modernization Preview.


## 2026-10-02 accepted runtime result

The corrective was accepted after deployment using real-device screenshots from the same iPhone standalone environment that reproduced the defect.

Accepted observations:

- Production standalone rendering reaches the bottom of the display with no exposed application-background strip.
- Modernization Preview standalone rendering reaches the bottom of the display with no exposed application-background strip.
- The approved Preview floating Bottom Nav remains visually positioned by its existing Preview tokens; the viewport fix did not require a Preview-specific spacing workaround.
- The normal mobile browser path, shown immediately before the corrective, already filled the browser's usable content viewport and was intentionally left unchanged.
- The correction therefore belongs to the installed-iOS-PWA root/runtime boundary, not Today, Bottom Nav, Preview screen sizing, Guide, Hero, ContentFrame spacing, or per-screen safe-area compensation.

The diagnostic tooling is intentionally retained. Do not remove it merely because this incident is closed; it provides a low-risk way to distinguish browser viewport, standalone viewport, root, Expo-child, shell, and scroll-container geometry if a future browser/OS update changes behavior.
