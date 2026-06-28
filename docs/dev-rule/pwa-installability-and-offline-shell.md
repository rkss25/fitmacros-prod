# fitmacros PWA current implementation

Updated: 2026-06-27

## Purpose

This is the single source of truth for the current fitmacros PWA implementation. The PWA should make the web app installable, resilient at app-shell level, and pleasant on mobile while keeping investment proportionate because native iOS and Android apps are planned.

The current PWA is **not** a native-app replacement and does **not** support offline food logging, queued writes, background sync, or authenticated data caching.

## Current product contract

### Installed app route access

- Regular browser guests keep full public marketing access.
- Installed PWA/native guests are app-first: `/`, `/about`, `/features`, `/pricing`, `/articles`, `/articles/*`, `/roadmap`, `/careers`, and protected app routes redirect to `/login`.
- Installed PWA/native guests can still access `/login`, `/terms`, `/privacy`, `/cookies`, `/delete-account`, `/status`, `/contact`, `/support`, `/faq`, `/troubleshooting`, and `/feedback`.
- Authenticated users do not see the COMPANY marketing section in More, and authenticated marketing deep links settle to `/today`.

### Install App

- `More > Install App` is always available.
- The destination uses the shared public-page/document design language.
- The page title is `Install App`.
- The page does not render a More-context Back button.
- Browser/PWA install is available now.
- Native App Store and Google Play versions are marked as coming soon.
- Android/desktop Chrome may expose the native browser install prompt.
- iPhone/iPad users receive Safari Add to Home Screen guidance.


### Installed PWA sign-in

- Installed PWA sessions use the same Sign In screen as browser sessions.
- Google sign-in is popup-first for browser and installed PWA sessions.
- Popup failures should surface actionable pop-up/storage/browser guidance rather than silently falling back to same-tab redirect.
- Embedded/in-app WebViews remain blocked for Google sign-in and should guide the user to the real browser.
- Native Capacitor sign-in is not covered by the PWA popup contract and remains a separate release-blocking auth phase.

### App launch

- Manifest launch stays neutral through `public/manifest.webmanifest`.
- Logged-in users should proceed to Today.
- Logged-out users in regular browsers keep normal public/auth routing. Logged-out users in installed PWA/native app context are routed to `/login` for landing, marketing, article, and protected app routes while utility/legal/support routes remain available.
- Startup update recovery can apply automatically before the user enters the app shell.
- In-app update prompts must wait until the app shell is entered and must use the shared toast system.

### Offline startup and fallback

Offline startup is intentionally simple:

- show one centered offline recovery surface;
- show no toast;
- show no Reload or Retry button;
- do not queue writes;
- do not unregister service workers;
- do not delete service-worker caches;
- automatically recover after connection is restored and the app origin is reachable.

Approved offline startup copy:

```text
You are currently offline.
Reconnect and fitmacros will reload automatically.
Nothing is queued while offline.
```

There are two technical paths, but one product contract:

- React path: if the cached app shell loads, `RuntimeFallbackScreen` owns the recovery surface.
- Static fallback path: if React cannot load, `public/offline.html` owns the recovery surface.

The static fallback exists because installed iOS PWAs can fail before React mounts. It must stay minimal and visually aligned with the React recovery screen, but it cannot import React components or the toast system.

### In-app offline state

After the authenticated app shell is entered:

- passive offline state uses the shared toast master only;
- the passive offline message is `You are currently offline.`;
- passive duplicate read-error noise should be suppressed;
- user-initiated failures may still show concise failure toasts such as `Save failed.`, `Log failed.`, or `Delete failed.`.

### Update handling

- Startup update or stale chunk recovery before app-shell entry may auto-recover because no user work is active yet.
- In-app update notices use the shared toast system and stay user-controlled.
- Update toasts use the warning `!` style and action order `Dismiss` then `Reload`.
- No automatic in-app reload should interrupt a composer or user action.

### Toast and notification ownership

- Toast copy and defaults live in `feedbackToastMaster`.
- Rendering goes through `GlobalFeedbackLayer` and `ToastNotice`.
- PWA/offline/update feedback must not introduce another React notification family.
- Toasts are allowed only after the user has entered the app shell, except user-initiated failures from active app screens.

## Current architecture map

### Public assets

- `public/manifest.webmanifest` — app identity, launch URL, display mode, icons, shortcuts.
- `public/sw.js` — production service worker, conservative caching, offline fallback, update activation support.
- `public/offline.html` — static last-resort offline fallback when React cannot mount.
- `public/icons/*` — install icons, maskable icon, and Apple touch icon.

### PWA runtime

- `src/lib/pwa/registerServiceWorker.js` — production registration, development cleanup, throttled update checks.
- `src/lib/pwa/pwaUpdateEvents.js` — update state and activation events.
- `src/lib/pwa/installPromptStore.js` — install prompt lifecycle and local install-state measurement.
- `src/lib/pwa/pwaRuntime.js` — PWA helpers, connection-aware preload helpers, and local install measurement utilities.
- `src/lib/pwa/isPwaContext.js` and `src/lib/pwa/pwaRouteGate.js` — installed PWA/native context and guest screen-access helpers.
- `src/lib/hooks/usePwaInstallPrompt.js` — hook used by Install App surfaces.

### Recovery and app-shell state

- `src/lib/runtime/deploymentUpdateRecovery.js` — deployment/update recovery helpers and offline recovery navigation helper.
- `src/components/system/RuntimeFallbackScreen.jsx` — React startup/update/offline recovery screen.
- `src/components/system/AppCrashScreen.jsx` — shared recovery card shell.
- `src/app/App.jsx` — startup/app-shell gating, toast mounting boundary, app-shell entered marker.
- `src/main.jsx` and `src/components/system/ErrorBoundary.jsx` — runtime fallback integration.

### Shared mobile shell

- `src/styles/tokens.css` — safe-area, app-height, bottom-nav, and surface tokens.
- `src/lib/hooks/useMobileViewportHardening.js` — mobile viewport and installed iOS PWA height/safe-area hardening.
- `src/lib/ui/mobileViewport.js` — mobile viewport helpers.
- `src/components/layout/ContentFrame.jsx` — shared content region between top and bottom chrome.
- `src/components/layout/TopNav.*` — shared top chrome.
- `src/components/layout/BottomNav.*` — shared bottom nav and lower mask.

### Shared overlay/sheet behavior

Shared overlay contract: DialogOverlay keeps focus trap support; mobile/PWA work must keep No screen-specific PWA safe-area hacks as a hard rule.

- `src/lib/hooks/useOverlayScrollLock.js` — reference-counted body/root scroll locking.
- `src/components/ui/overlays/DialogOverlay.jsx` — shared modal/dialog overlay primitive.
- `src/components/ui/overlays/SheetOverlay.jsx` — shared sheet path.
- `src/components/ui/BottomComposer.jsx` — shared composer sheet behavior.

### Install App page

- `src/features/more/MoreOverlay.jsx` — always exposes `Install App`.
- `src/features/more/PwaInstallHelpScreen.jsx` — uses the public document shell for the Install App page.

## Service-worker rules

The service worker is intentionally conservative.

Allowed to cache:

- offline fallback page;
- manifest;
- app icons and brand assets;
- same-origin built JS/CSS/font/image assets;
- same-origin navigation fallbacks for app-shell resilience.

Network-only by design:

- Firebase Auth;
- Firestore;
- Firebase Realtime Database hosts;
- Cloud Functions;
- Paddle checkout/API hosts;
- Google Analytics / GTM;
- Ads;
- Sentry;
- Google account and Firebase auth helper domains;
- `/__/auth`, `/__/firebase`, `/__/functions`, `/__/analytics`, and `/__/paddle` helper paths.

Never cache authenticated API responses or mutation payloads in the service worker.

## Offline write boundary

Current status:

- no offline food logging;
- no queued writes;
- no IndexedDB mutation queue;
- no background sync;
- no replay after reconnect;
- no authenticated Firebase response caching.

Future offline write sync should only happen as a separate major architecture phase. It would require durable `clientOperationId` values, idempotent writes, duplicate prevention, auth/account guards, replay ordering, failure states, observability, and Firestore-rule review.

Because native apps are planned, this is not required for the current PWA closure.

## Validation commands

Run before delivery:

```bash
npm ci --prefer-offline --ignore-scripts --no-audit --no-fund --loglevel=error
npm run lint
npm run build
npm run performance:validate
npm run pwa:validate
npm run mobile:validate
npm run test:mobile
npm run lint:typography
npm run lint:typography:contrast
npm run readiness:style-ownership
node ./scripts/check-generated-artifacts.mjs
```

Important validation scripts:

- `scripts/validate-pwa-assets.mjs`
- `scripts/validate-pwa-runtime.mjs`
- `scripts/validate-pwa-screen-access.mjs`
- `scripts/validate-pwa-install-productization.mjs`
- `scripts/validate-mobile-browser-smoke.mjs`
- `scripts/validate-overlay-sheet-contract.mjs`
- `scripts/validate-mobile-performance-budget.mjs`

## Manual QA checklist before PWA closure

### Installability

- Chrome DevTools Application > Manifest shows valid app name, icons, display mode, start URL, scope, and shortcuts.
- Android Chrome install works.
- Android installed icon is centered and not clipped.
- iOS Add to Home Screen works.
- iOS home-screen icon is centered and does not show a border/halo.
- `More > Install App` is always visible.
- Install App page uses public-page design and has no Back button.

### Launch, offline, and update

- Android installed PWA launches online and reaches Today when logged in.
- iOS installed PWA launches online and reaches Today when logged in.
- Android offline launch shows one centered offline screen, no toast, no button.
- iOS offline launch/fallback shows the same product copy and does not blank-screen.
- Reconnect from Android offline startup automatically recovers.
- Reconnect from iOS static fallback automatically recovers.
- Startup update auto-applies before app-shell entry.
- In-app update uses shared toast only after app-shell entry.
- No passive toast appears over startup/recovery/fallback screens.

### Mobile shell

Recommended lightweight viewport smoke coverage uses 390x844, 430x932, 768x1024, and desktop narrow layouts.

- Installed iOS PWA top nav does not overlap the status area.
- Installed iOS PWA bottom nav sits correctly without needing a drag.
- Android installed PWA bottom nav sits correctly.
- Bottom nav mask remains intact.
- Quick Log composer keeps focused fields visible with keyboard.
- Meals composer keeps focused fields visible with keyboard.
- Toast appears directly below the top-nav area once the app shell is entered.
- Overlays lock background scroll and restore scroll only after closing.

### Hosting and SEO

- Protected routes remain `noindex, nofollow, noarchive`.
- `/__/auth` helper route remains safely isolated for legacy/future redirect helper use, but current web/PWA Google sign-in is popup-first and should not depend on same-tab redirect for normal login.
- `/sw.js` is served with no-cache headers and `Service-Worker-Allowed`.

## Lightweight future enhancements

These are optional and should not block PWA closure:

1. Real Playwright/Lighthouse browser automation if package changes are later approved.
2. Manifest screenshots after product-approved app screenshots exist.
3. More advanced install prompt timing after native app strategy is clearer.
4. Bundle analysis with a real analyzer if startup size grows beyond current budgets.
5. Offline write sync only if native apps are delayed and the product explicitly needs offline logging.

## Do not reintroduce

- Multiple PWA/offline notification families.
- Passive offline toasts before app-shell entry.
- Manual Retry/Reload buttons on offline startup/fallback.
- Service-worker unregister/cache deletion from `public/offline.html`.
- Offline food logging or queued writes without a separate approved architecture phase.
- Screen-specific safe-area hacks.
- More-specific Install App page styling or Back button.
