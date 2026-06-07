# M-PWA-08B — Install Entry Discoverability and iOS Fallback Reload Fix

Date: 2026-06-05

## Purpose

Live Android/iOS QA showed two remaining PWA product issues:

1. `More > Install app` could disappear after the user removed an installed PWA because the previous accepted-install measurement was treated as installed state.
2. The iOS static offline fallback could enable `Reload` but fail to leave the fallback reliably after connection returned.

This patch keeps the approved PWA scope intact: no offline writes, no new notification family, no package changes, and no service-worker caching expansion.

## Root cause

### Install entry

The install store treated either standalone display mode or a prior accepted native install prompt as installed. That hid the user-initiated More-menu install entry even after the user removed the installed app and returned to the browser.

Native `beforeinstallprompt` is also opportunistic on Android/Chrome. It is not guaranteed to fire immediately after uninstall/reinstall testing, so the app must keep a manual install guidance path visible when it is not running standalone.

### iOS fallback reload

Android can often restore enough cached React shell to show the React `RuntimeFallbackScreen`. iOS installed PWA can fail before React mounts and fall back to `public/offline.html`.

The static fallback was probing `manifest.webmanifest`, which is a service-worker-managed asset. That can make the fallback readiness check less reliable on iOS because the probe can interact with SW/cache behavior instead of proving the app origin can serve the navigation shell. The fallback now probes the app root with a cache-busted HTML request, which bypasses the SW asset path and better represents whether reload/navigation can work.

## Contract after fix

- `More > Install app` is visible whenever fitmacros is not already running in installed/standalone mode.
- If a native Android/Chrome install prompt is available, tapping the row opens it.
- If the native prompt is not available, tapping the row opens the approved install guidance screen.
- Prior accepted-install measurement does not hide the install row after uninstall.
- The static fallback `Reload` starts disabled, becomes enabled only after an app-root probe succeeds, never auto-navigates on reconnect, and navigates only after the user taps.
- The static fallback keeps the same approved offline recovery copy and design contract as the React recovery screen.

## Files changed

- `src/lib/pwa/installPromptStore.js`
- `src/features/more/MoreOverlay.jsx`
- `public/offline.html`
- `scripts/validate-pwa-install-productization.mjs`
- `docs/dev-rule/pwa-installability-and-offline-shell.md`
- `CHANGELOG.md`

## Manual QA

### Install entry

1. Remove the installed PWA from Android/iOS.
2. Open fitmacros in the browser.
3. Enter the app and open More.
4. Confirm `Install app` is visible.
5. On Android/Chrome, tap it.
   - Expected: native prompt opens when available; otherwise the install guide opens.
6. On iOS/Safari, tap it.
   - Expected: install guidance opens.

### iOS fallback reload

1. Open installed PWA online once.
2. Fully close it.
3. Turn off network.
4. Relaunch the PWA.
5. Confirm the static offline fallback matches the approved recovery design.
6. Confirm `Reload` is disabled while connection is unavailable.
7. Restore connection.
8. Confirm there is no automatic reload.
9. Tap `Reload`.
10. Confirm fitmacros leaves the fallback and opens the app.
