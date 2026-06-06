# M-PWA-04D — Offline Update Recovery Layout Stabilization

Date: 2026-06-05

## Purpose

This follow-up stabilizes the offline + deployment-update recovery state observed during live PWA QA.
The previous recovery behavior was technically safer than a silent reload loop, but the user-facing result was still noisy:

- the recovery card sat too high on iOS instead of being centered;
- the primary button used a glow effect that does not match fitmacros' current UI direction;
- the primary action was too verbose and left-aligned;
- a queued offline toast could stack over the blocking recovery screen;
- startup/auth loading could still render feedback before the user had entered the app;
- reload could appear to do nothing when the browser could not complete a normal reload.

## Scope

Small shared-system stabilization only.

Changed areas:

- `src/components/system/AppCrashScreen.jsx`
- `src/components/system/AppCrashScreen.module.css`
- `src/components/system/RuntimeFallbackScreen.jsx`
- `src/components/system/ErrorBoundary.jsx`
- `src/app/App.jsx`
- `src/main.jsx`
- `src/lib/runtime/deploymentUpdateRecovery.js`
- related tests and validation script

No product/business behavior changed.

## Behavior contract

### Blocking deployment-update recovery

When the app is in a blocking deployment-update recovery state:

- the recovery card is vertically centered using dynamic viewport height;
- safe-area padding is respected;
- no toast is stacked on top of the recovery card;
- the action is a simple `Reload` button;
- the action is right-aligned;
- the primary button has no glow effect;
- if reload is unavailable because the browser is offline, the UI switches to offline recovery copy and disables the button.

### Offline/update toast timing

`NetworkStatusBanner` must not mount during startup/auth loading or blocking runtime recovery. The offline/update toast bridge now mounts only after the authenticated app shell has been entered.

This keeps system toasts from appearing before the user fully enters the app and prevents toast stacking over recovery screens.

### Reload behavior

Deployment recovery reload uses a cache-busting recovery navigation parameter instead of relying only on `location.reload()`. This makes the manual reload action more reliable for stale deployment states on web and installed PWA contexts.

Reload is still manual only. No automatic reload loop was reintroduced.

## Manual QA

After deployment:

1. Open the app online once.
2. Trigger the stale deployment/offline recovery state.
3. Confirm the card is centered, not pinned to the top.
4. Confirm no offline toast stacks over the recovery card.
5. Confirm the button says `Reload`, is simple, and is right-aligned.
6. Confirm no glow effect appears on the button.
7. Turn the connection off and confirm reload is disabled or switches to offline recovery copy.
8. Turn the connection back on and tap Reload.
9. Confirm the web/PWA view navigates/reloads instead of doing nothing.
10. Confirm there is no automatic reload/flicker loop.

## Explicit non-goals

- No offline writes.
- No queued sync.
- No service-worker cache expansion.
- No Firebase rules/data changes.
- No package/dependency changes.
- No nav redesign.
- No toast redesign.
- No food logging or macro logic changes.
