# M-PWA-10B — Offline recovery reliability and Install App shell alignment

## Goal

Correct the remaining offline recovery drift without adding offline writes, new notification surfaces, or destructive service-worker reset behavior.

## Verified issue

Android installed PWA can reach the React recovery screen because the cached app shell often starts successfully. iOS installed PWA can still fall back to `public/offline.html` because React may not mount when iOS cannot restore one of the required shell files during an offline launch.

The two paths must behave the same from the product point of view:

```text
Launch offline
→ show one centered offline recovery screen
→ no toast
→ no button
→ reconnect
→ probe the app origin
→ automatically navigate back into fitmacros
```

## Implementation

- `public/offline.html` no longer unregisters service workers or clears `fitmacros-sw-*` caches.
- The static fallback probes `/` with `cache: 'no-store'` and navigates to `/today?source=offline_reconnect&fitmacros_recovery_reload=...` once the origin is reachable.
- React startup offline recovery uses `requestOfflineRecoveryReload()` instead of the deployment-update reload path.
- The Install App page uses the shared public document shell and intentionally ignores More-context back actions so it matches public-page behavior.

## Guardrails

- No offline writes.
- No queued sync.
- No authenticated service-worker data caching.
- No service-worker unregister/cache deletion from the static offline fallback.
- No package/dependency changes.

## Manual QA

1. Android installed PWA: launch offline, reconnect, confirm it auto-recovers without a toast or button.
2. iOS installed PWA: launch offline into the static fallback, reconnect, confirm it leaves the fallback and opens fitmacros without a white blank screen.
3. Install App: open from More and confirm there is no Back button in the public-page header.
