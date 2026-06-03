# fitmacros PWA installability and offline shell contract

Updated: 2026-06-03

## Purpose

fitmacros should be installable and resilient as a PWA without changing authenticated product behavior, food logging semantics, Firebase rules, billing, ads, analytics, or simulator math.

This pass implements the installability/offline-shell foundation recommended by the mobile/PWA readiness audit:

- web app manifest
- install icons, maskable icon, and Apple touch icon
- platform metadata in `index.html`
- production-only service-worker registration
- conservative service worker with offline fallback
- PWA asset validation script

## Canonical PWA files

- `public/manifest.webmanifest`
- `public/icons/fitmacros-icon-192.png`
- `public/icons/fitmacros-icon-512.png`
- `public/icons/fitmacros-maskable-512.png`
- `public/icons/apple-touch-icon.png`
- `public/offline.html`
- `public/sw.js`
- `src/lib/pwa/registerServiceWorker.js`
- `scripts/validate-pwa-assets.mjs`

## Service-worker rules

The service worker is intentionally conservative.

Allowed to cache:

- offline fallback page
- manifest
- app icons
- brand assets
- same-origin built JS/CSS/font/image assets
- same-origin navigations as runtime fallback candidates

Network-only by design:

- Firebase Auth
- Firestore
- Firebase Realtime Database hosts
- Cloud Functions
- Stripe
- Google Analytics / GTM
- Ads
- Sentry
- Google account/Firebase auth helper domains

Do not cache authenticated API responses or food logging writes in this layer. Offline food logging requires a separate sync-queue design and is out of scope.

## Registration rules

`registerFitmacrosServiceWorker()` runs only when:

- the browser supports service workers
- the build is production
- the page has loaded

Registration failure must never block app startup or show a user-facing error.

## Validation

Run:

```bash
npm run pwa:validate
```

This fails if the manifest, platform metadata, icons, service worker, offline fallback, or conservative network-only markers are missing.
