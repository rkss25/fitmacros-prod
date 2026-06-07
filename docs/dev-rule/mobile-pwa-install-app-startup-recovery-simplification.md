# M-PWA-08C — Install App and Startup Recovery Simplification

Date: 2026-06-07

## Scope

This patch simplifies the install and startup recovery flows after live Android/iOS PWA testing showed drift between the React recovery screen and the static service-worker fallback.

## Install App contract

- `More > Install App` is always visible.
- The entry opens a stable Install App page instead of being hidden behind browser prompt state.
- The page follows the public/help-page language style.
- The page explains browser installation today.
- The page states that native App Store and Google Play versions are coming soon.

## Startup update contract

- If an update is detected while the app is still initiating, fitmacros applies the update automatically.
- The user is not asked to tap Reload before entering the app.
- Once the user is fully inside the app shell, update notices remain controlled through the shared toast system.

## Startup offline contract

- Offline startup shows one centered offline recovery screen.
- The offline recovery screen has no Reload button.
- When connection is restored, fitmacros automatically reloads/recovers.
- Passive toasts remain suppressed until the app shell has been entered.

## Static fallback contract

`public/offline.html` exists because iOS installed PWAs can fail before React mounts. It must still follow the same approved recovery language:

- `OFFLINE`
- `You are currently offline.`
- `Reconnect and fitmacros will reload automatically.`
- `Nothing is queued while offline.`

The static fallback uses a connection probe and automatically performs a cache-busted recovery navigation after reconnect.

## Not changed

- No offline writes.
- No queued sync.
- No service-worker cache expansion.
- No Firebase rules or data contract changes.
- No package or dependency changes.
- No food logging, macro math, billing, ads, analytics semantics, onboarding, profile, nav, or bottom-nav behavior changes.
