# M-PWA-08D — Install App public page and iOS fallback reset

Date: 2026-06-07

## Scope

This corrective pass keeps the M-PWA mobile/PWA work focused on two remaining product inconsistencies:

- `More > Install App` must behave like a stable public/help page, not a More-specific conditional install prompt screen.
- The iOS static offline fallback must be able to escape a stale service-worker fallback state after connection returns.

## Verified root causes

### Install App page drift

The previous Install App implementation used `PwaInstallHelpScreen.module.css` and authenticated app card styling. That made the page look unlike the public pages. The correct shared layer is the public page primitive family:

- `PublicDocumentShell`
- `PublicSection`
- `PublicPageHeader`
- public document/card classes in `globals.css`

### iOS fallback drift

Android can restore the cached React app shell during an offline launch, so it reaches `RuntimeFallbackScreen`. iOS installed PWA can fail before React mounts after service-worker/update/cache lifecycle changes, so the service worker serves `public/offline.html`.

That static fallback cannot use React. It must still follow the same approved recovery design and must be able to recover even when the old service worker keeps serving the fallback.

## Changes

- Rebuilt `PwaInstallHelpScreen` with `PublicDocumentShell`.
- Removed the More-specific Install App CSS module.
- Kept `More > Install App` always visible and titled exactly `Install App`.
- Clarified App Store and Google Play availability as coming soon while browser install is available now.
- Added a startup app-shell marker so manual deployment update prompts are reserved for after the app shell has actually been entered.
- Changed startup import deployment-update failures to request automatic recovery before rendering a fallback.
- Changed startup deployment recovery UI to show `Updating fitmacros.` instead of the manual `Update needed` reload card.
- Superseded by M-PWA-10B: `public/offline.html` no longer unregisters service workers or clears `fitmacros-sw-*` caches because that proved unsafe on iOS installed PWA recovery. The fallback now uses a non-destructive network probe and cache-busted navigation.

## Explicit non-goals

- No offline write queue.
- No Firebase rules/data contract changes.
- No service-worker cache expansion for authenticated data.
- No package/dependency changes.
- No food logging, macro math, simulator, billing, ads, analytics, onboarding, profile, nav, or bottom-nav changes.

## Manual QA

### Install App

1. Open More.
2. Confirm `Install App` is always visible.
3. Open it.
4. Confirm it uses public-page typography, spacing, and document-card language.
5. Confirm it states browser install is available now.
6. Confirm App Store and Google Play native versions are described as coming soon.

### iOS installed PWA fallback

1. Open the installed PWA online once.
2. Fully close it.
3. Turn off Wi-Fi/data.
4. Launch the installed PWA.
5. Confirm the centered offline fallback appears with no button and no toast.
6. Restore connection.
7. Confirm the fallback automatically opens fitmacros after reconnect without unregistering service workers or clearing caches.

### Startup update

1. Trigger a startup deployment mismatch.
2. Confirm the app attempts update recovery automatically.
3. Confirm `Update needed` with a manual `Reload` button is not shown before the app shell has been entered.
4. Confirm in-app update toast behavior remains reserved for fully entered app sessions.
