# M-PWA-04C — Offline Deployment Recovery Stabilization

Date: 2026-06-06  
Scope: Emergency stabilization after live-device QA showed an aggressive deployment-update/offline recovery loop.

## Verified issue

Live iOS installed-PWA QA showed that, after the M-PWA-04B offline fallback change, a deployment-update mismatch while offline could feel aggressive:

- the update recovery path attempted to reload without a user tap;
- the screen could flicker as stale hashed assets continued to fail while the device was offline;
- the full-page deployment recovery UI could stack with the offline toast;
- the recovery copy said `fitmacros was updated` even when the useful user state was really offline recovery.

## Root cause

The runtime deployment-update recovery helper still allowed a one-time automatic reload for stale chunk/module/preload errors. That earlier behavior was intended as a silent stale-asset recovery, but it is not safe enough for installed PWA offline conditions. While offline, a reload cannot reliably fetch the current app files and can create a flicker/retry loop feeling.

## Implementation

- Deployment-update mismatches no longer auto-reload.
- `handleDeploymentUpdateError` always returns a manual recovery issue for stale chunk/module/preload signatures.
- `requestDeploymentUpdateReload` now refuses to reload while `navigator.onLine === false`.
- The runtime deployment-update recovery screen shows offline-specific copy when the browser is offline.
- The reload button is disabled while offline and becomes useful again once the network state returns.
- The blocking runtime recovery branch no longer renders `NetworkStatusBanner`, preventing the global offline toast from stacking over the recovery screen.
- The service-worker update toast remains the user-initiated update path for the normal running app.

## Preserved behavior

- Background update-like errors after stable boot remain non-blocking and do not replace the running app.
- User-triggered update reload through the PWA update toast remains available while online.
- Offline writes remain unsupported and unqueued.
- No service-worker caching rules were expanded.
- No package or dependency versions changed.

## Manual QA

After deployment:

1. Open the installed PWA online once so the latest app shell can cache.
2. Turn off connection.
3. Relaunch or trigger a stale deployment/update mismatch while offline.
4. Confirm there is no automatic reload loop or flicker.
5. Confirm only one recovery message is visible.
6. Confirm offline recovery copy is shown instead of `fitmacros was updated` while offline.
7. Confirm the reload action is disabled while offline.
8. Reconnect.
9. Confirm reload becomes available and only runs after a user tap.
10. Confirm normal in-app offline toast still appears on regular app screens, not on the blocking recovery screen.
