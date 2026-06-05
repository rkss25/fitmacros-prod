# M-PWA-03 — Service-worker lifecycle and cache hardening

Updated: 2026-06-05

## Purpose

M-PWA-03 hardens the existing fitmacros PWA service-worker lifecycle without changing authenticated product behavior, food logging behavior, Firebase data contracts, billing, ads, analytics semantics, simulator math, navigation design, or toast visual design.

This phase follows the mobile/PWA audit recommendation to make service-worker update and cache behavior more deterministic after the installability baseline was verified.

## Source-code verified status

The current repo already had a safe foundation before this phase:

- `public/sw.js` existed and used conservative app-shell/static asset caching.
- Firebase/Auth/Firestore/Cloud Functions/Stripe/analytics/ads/Sentry paths and hosts were network-only.
- Script-like requests were protected from HTML fallback responses.
- A waiting service worker surfaced through the shared update toast path.
- Update activation remained user-initiated through `SKIP_WAITING` and `controllerchange` reload handling.

M-PWA-03 keeps those rules intact.

## Changes made in this phase

### Build-stamped service-worker cache version

`public/sw.js` now keeps a source placeholder:

```js
const FITMACROS_SW_VERSION = 'fitmacros-sw-__FITMACROS_BUILD_ID__';
```

The production build stamps `dist/sw.js` with a deployment/build id through:

- `scripts/stamp-service-worker-build.mjs`
- the root `package.json` `build` script

This avoids relying on a human or future AI to manually bump a cache version string for every release. The source file stays stable, and the generated build output receives the version used by the deployed service worker.

### Proactive update discovery for long-lived tabs

`src/lib/pwa/registerServiceWorker.js` now performs throttled update checks when:

- the app first registers the production service worker;
- the tab becomes visible again;
- the window regains focus;
- the browser comes back online;
- the app remains open long enough for the periodic check interval.

The update check is throttled to avoid repeated network checks while still improving stale-tab discovery. A waiting worker still only shows through the existing shared update toast path. The app does not silently reload while a user is logging food or using a composer.

### Runtime cache growth limit

`public/sw.js` now trims the runtime cache after navigation/static asset cache writes. This keeps app-shell resilience while preventing unlimited growth of same-origin navigation/static asset cache entries.

The cache remains intentionally conservative. It still does not cache authenticated data or write payloads.

## Explicitly preserved behavior

M-PWA-03 does not add offline writes or queued mutations.

Still network-only:

- Firebase Auth
- Firestore
- Firebase Realtime Database hosts
- Cloud Functions
- Stripe
- Google Analytics / GTM
- Ads
- Sentry
- Google/Firebase auth helper paths

Still user-controlled:

- applying a waiting service-worker update;
- reloading into a new deployment;
- deciding whether to interrupt composer work.

## Validation coverage added

M-PWA-03 extends the existing static/runtime checks so regressions are caught by:

- `npm run pwa:validate`
- `src/lib/pwa/serviceWorkerRuntime.test.js`
- `src/lib/pwa/registerServiceWorker.test.js`

The validation now verifies:

- the build-stamped SW cache-version placeholder exists in source;
- the build script stamps `dist/sw.js`;
- runtime cache trimming exists;
- proactive update checks are throttled and wired to focus, visibility, reconnect, and periodic triggers;
- Firebase/Auth/Stripe and other product endpoints remain network-only;
- update activation remains routed through the existing waiting-worker/shared-toast path.

## Manual QA required after deployment

Source validation cannot fully prove browser cache lifecycle behavior. After deployment, use `docs/dev-rule/mobile-pwa-qa-matrix.md` to capture evidence for:

- an old open tab receiving a new waiting service worker;
- the update toast appearing once;
- Reload applying the update through `controllerchange`;
- no silent reload while a composer is open;
- old `fitmacros-sw-*` caches being removed after activation;
- offline fallback still working after a new deployment;
- Firebase/Auth/Stripe requests remaining network-only in DevTools.

## Deferred to later phases

Not included in this phase:

- Workbox or Vite PWA plugin adoption;
- generated precache manifest;
- browser automation / Playwright / Lighthouse;
- install prompt productization;
- offline write queue;
- overlay/sheet refactor;
- bundle optimization.

Those remain later roadmap items unless explicitly approved.
