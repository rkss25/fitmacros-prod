# fitmacros PWA installability and offline shell contract



## M-PWA-10 — Final mobile/PWA release QA closure

M-PWA-10 defines the final release QA gate for the mobile/PWA readiness track. It is documentation/checklist only: source validation must pass and live Android, iOS, and desktop browser evidence must be captured before mobile/PWA readiness is considered closed. See `docs/dev-rule/mobile-pwa-final-release-qa-closure.md`.

## M-PWA-09 — Offline write sync architecture

M-PWA-09 is architecture documentation only. The current app remains read-only while offline, with no queued writes, background sync, authenticated service-worker data caching, or mutation replay. Future offline write sync requires operation IDs, idempotency, replay guards, auth/account checks, duplicate prevention, and explicit pending/synced/failed UI states before implementation. See `docs/dev-rule/mobile-pwa-offline-write-sync-architecture.md`.


## M-PWA-08D — Install App public page and iOS fallback reset

M-PWA-10B corrects the remaining Install App and offline recovery drift. The stable `More > Install App` page now uses the shared public document shell without a More-context Back action, and the static fallback auto-recovers with a non-destructive network probe plus cache-busted navigation after reconnect. See `docs/dev-rule/mobile-pwa-offline-recovery-reliability-install-app-shell-alignment.md`.

## M-PWA-08C install app and startup recovery simplification

M-PWA-08C keeps `More > Install App` always visible as a stable help/product page, removes the manual reload button from offline startup recovery, and aligns the static service-worker fallback with the React recovery contract. Startup updates may auto-apply before the user enters the app shell; in-app update notices still use the shared toast system.

Implementation record: `docs/dev-rule/mobile-pwa-install-app-startup-recovery-simplification.md`

## M-PWA-08B install entry and iOS fallback reload fix

Live QA showed that `More > Install App` must remain discoverable after a user removes an installed PWA, and that the static iOS fallback reload must verify the app navigation shell instead of probing a service-worker-managed asset. The follow-up record is in `docs/dev-rule/mobile-pwa-install-entry-and-ios-fallback-reload-fix.md`.


## M-PWA-07 mobile performance and bundle ownership

M-PWA-07 added a dependency-free mobile performance validation baseline in `docs/dev-rule/mobile-pwa-mobile-performance-bundle-ownership.md` and `scripts/validate-mobile-performance-budget.mjs`. The phase protects current mobile bundle ownership, route lazy boundaries, connection-aware heavy preload behavior, and key gzip budgets without adding Playwright, Lighthouse, a bundle analyzer, or package dependencies.

Updated: 2026-06-06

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

Do not cache authenticated API responses or food logging writes in this layer. Offline food logging requires a separate sync-queue design and is out of scope. Current v1 offline UX must not queue or replay food logging writes.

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

## 2026-06-05 M-PWA-01 evidence baseline

M-PWA-01 does not change PWA runtime behavior. It adds a live-device/browser QA evidence baseline so future mobile/PWA phases start from verified results instead of assumptions.

Manual QA evidence is tracked in:

- `docs/dev-rule/mobile-pwa-qa-matrix.md`

Use that matrix to separate source-code verified status, manual QA required items, deployed/browser-cache issues, and real implementation blockers before changing service-worker, install prompt, offline UX, overlay, automation, or performance code.

## 2026-06-05 M-PWA-02 installability presentation audit

M-PWA-02 was handled as an audit-first installability presentation pass. The current source already has the expected manifest identity, launch URL, standalone display mode, dark/light browser theme-color metadata, Apple mobile metadata, required icon files, maskable icon, Apple touch icon, and core route shortcuts.

The source-level audit and validation hardening are recorded in:

- `docs/dev-rule/mobile-pwa-installability-presentation-audit.md`

No manifest field replacement, icon redraw, screenshot addition, install prompt productization, service-worker lifecycle change, runtime behavior change, or package change was made in this phase. Manifest screenshots and richer app-store-like media remain deferred until actual product-approved capture assets are available.



## 2026-06-05 M-PWA-03 service-worker lifecycle and cache hardening

M-PWA-03 keeps the existing conservative service-worker strategy but makes release lifecycle behavior safer for long-lived tabs and future deployments.

The implementation record is tracked in:

- `docs/dev-rule/mobile-pwa-service-worker-lifecycle-cache-hardening.md`

The production build now stamps `dist/sw.js` with a deployment/build-specific service-worker cache version through `scripts/stamp-service-worker-build.mjs`, so cache names no longer rely on manually changing a hard-coded version for every release. The source `public/sw.js` keeps a placeholder, while deployed build output receives the concrete version.

`registerFitmacrosServiceWorker()` now runs throttled update checks after initial registration, on tab visibility return, on window focus, on reconnect, and periodically for long-lived tabs. Waiting workers still surface through the existing shared PWA update toast path and remain user-applied.

`public/sw.js` now trims runtime cache entries after navigation/static asset cache writes. Firebase/Auth/Firestore/Cloud Functions/Stripe/analytics/ads/Sentry and auth helper paths remain network-only. Offline writes and queued mutation sync remain explicitly out of scope.

## 2026-06-06 M-PWA-04 offline UX v1 — read-only clarity, no queued writes

M-PWA-04 clarifies the current offline contract without adding offline food logging or queued write sync. The app can reopen cached shell assets or the branded offline fallback, but live food logging and account data still require a connection.

The implementation record is tracked in:

- `docs/dev-rule/mobile-pwa-offline-ux-read-only-clarity.md`

Offline state remains routed through the single shared toast system using `feedbackToastMaster.offline`: `You’re offline. Live changes need connection.` User-triggered writes fail fast while the browser is known offline instead of waiting for an online event and replaying automatically. `public/offline.html` also states that nothing is queued while offline, and `npm run pwa:validate` guards that copy.

## M-PWA-04B — Offline fallback centered retry alignment

M-PWA-04B refines the static offline fallback page after live iOS installed-PWA QA showed it looked too large and too close to the top of the screen. The React app may not be loaded when `public/offline.html` appears, so it cannot use `ToastNotice` directly. The fallback now follows the same compact product direction while staying a static service-worker fallback.

`public/offline.html` is now centered with `100dvh`, safe-area-aware padding, a more compact card, and a Retry action that checks connection state before reopening `/today?source=offline_retry`. The in-app offline state remains owned by `feedbackToastMaster`; this patch does not add a new React notification surface or queued-write behavior. The implementation record lives in `docs/dev-rule/mobile-pwa-offline-fallback-centered-retry.md`.

Do not add offline writes, background sync, IndexedDB mutation queues, or authenticated Firebase response caching without a separately approved M-PWA-09 architecture phase.

## 2026-06-03 hardening notes

- Development builds now unregister stale fitmacros service workers and delete fitmacros service-worker caches. This prevents old PWA caches from serving HTML for Vite source-module requests during local or WebContainer preview testing.
- The service worker treats Firebase helper paths such as `/__/auth`, `/__/firebase`, `/__/functions`, `/__/analytics`, and `/__/stripe` as network-only.
- The service worker cache strategy is limited to app-shell/static assets and same-origin navigations. It should not cache arbitrary source modules, authenticated API responses, Firebase/Auth responses, or payment/analytics/ads endpoints.
- Google redirect sign-in stores its pending marker in both session storage and local storage so installed-PWA returns, especially iOS standalone flows, do not lose redirect context before Firebase resolves auth state.
- `index.html` includes both `mobile-web-app-capable` and Apple mobile web app metadata for broader install-shell compatibility.

## 2026-06-03 install UX and update lifecycle notes

- `src/lib/pwa/installPromptStore.js` captures `beforeinstallprompt` once at app startup and exposes a controlled install action for product UI. The prompt state records accepted/dismissed outcomes locally so users are not repeatedly interrupted.
- The More menu owns the install entry point. Desktop/Android browsers use the native prompt when available; iOS Safari opens the `Install App` guidance screen because iOS does not expose the same prompt event.
- `src/lib/pwa/pwaUpdateEvents.js` centralizes service-worker update events. A waiting service worker surfaces a small update banner through `NetworkStatusBanner`; the user chooses when to reload so food logging/composer edits are not interrupted.
- `public/sw.js` supports explicit `SKIP_WAITING`, but activation is user-initiated through the update banner instead of silently reloading the app.
- Auth, Firebase, Stripe, analytics, ads, Sentry, Cloud Functions, and Firebase helper paths remain network-only. Do not expand caching to authenticated data without a dedicated offline sync design.
- `AppShell` route/chunk preloading is connection-aware. Heavy routes such as Insights and Projection are skipped or deferred on `saveData`, `slow-2g`, `2g`, and `3g` connections.
- `npm run pwa:validate` now runs both static asset validation and runtime contract validation through `scripts/validate-pwa-runtime.mjs`.


## 2026-06-04 runtime deployment recovery contract

This issue is website-wide, not PWA-only. The installed PWA can expose it through an old app shell and new chunks, but the normal website can also hit it when a deployment finishes while a tab is already open.

Runtime contract:

- Stale chunk, dynamic import, module-script, JS/Wasm MIME, and CSS/JS preload failures are deployment-update mismatches.
- Deployment-update mismatches must not auto-reload. They show calm manual recovery copy and wait for an explicit user action.
- If the browser is offline during deployment recovery, fitmacros shows offline recovery copy and disables reload until the connection returns.
- Deployment-update mismatches must not increment fatal recovery counters and must not clear local/server-backed user data.
- Fatal App Recovery remains reserved for non-update runtime corruption or startup failures.
- Successful app bootstrap resets both fatal recovery tracking and deployment-update retry tracking.

Service-worker contract:

- Navigation requests can use the offline/app-shell fallback strategy.
- Script/module assets must never be answered with an HTML fallback by the service worker.
- Cached/fetched JS, MJS, Worker, Wasm, and CSS assets must pass content-type checks before being served from the service-worker asset path.
- Firebase/Auth/Firestore/Cloud Functions/Stripe/analytics/ads/Sentry endpoints remain network-only.

## 2026-06-04 installed PWA safe-area viewport contract

Installed PWA chrome must stay inside the workable viewport on phones with status bars, camera cutouts, and home indicators.

Layout contract:

- `src/styles/tokens.css` owns the shared safe-area tokens for authenticated app chrome.
- Top chrome uses `--app-safe-area-top`, not raw one-off `env(safe-area-inset-top)` values in component CSS.
- Bottom chrome uses `--bottom-nav-visual-bottom-inset`, which keeps the visible bottom nav close to the actual bottom while still protecting content/composer rails with the app bottom safe-area token.
- `src/lib/hooks/useMobileViewportHardening.js` marks the root with `data-ios-standalone-pwa="true"` when the installed iOS PWA shell is detected. This enables a conservative top/content fallback if WebKit reports missing or unstable safe-area values, while the visible bottom nav uses the raw bottom safe-area value so it does not float high on first launch.
- The bottom nav fixed shell remains anchored to `bottom: 0`, while the visible nav rail is aligned to the bottom of that shell and padded above the home-indicator area.
- Do not solve PWA safe-area issues with screen-specific margins. Use the shared tokens and layout primitives so Today, History, Quick Log, Insights, and Meals remain synchronized.

### 2026-06-04 follow-up: workable viewport and post-boot runtime guard sensitivity

Installed PWA fullscreen layout must treat the iOS status/camera area as outside the authenticated app workspace. The shared `ContentFrame` owns this by using `--content-frame-top-inset`, and `tokens.css` raises that inset only when `data-ios-standalone-pwa="true"` is present. Do not add screen-specific top margins to Today, History, Quick Log, Insights, or Meals.

The visible bottom navigation should sit near the bottom usable area, not float high above the content. For installed iOS PWA mode, keep this controlled by `--bottom-nav-visual-bottom-inset` in shared tokens rather than per-tab CSS.


### 2026-06-05 follow-up: iOS installed PWA bottom nav initial settle

M-PWA-03B records the live-device issue where the installed iOS PWA opened with the bottom nav sitting high until the user dragged/scrolls the viewport. The fix keeps the conservative iOS top/content fallback but changes the visible bottom nav inset to use the raw `--safe-area-bottom` value capped to a compact amount, and adds delayed iOS standalone viewport refreshes in `useMobileViewportHardening.js`.

See `docs/dev-rule/mobile-pwa-ios-bottom-nav-initial-position-fix.md` for the implementation record and manual QA expectations.

### 2026-06-05 follow-up: iOS installed PWA app-height launch correction

Live screenshots after M-PWA-03B confirmed the bottom nav could still sit high until a drag/scroll. The corrected root cause is not only the bottom safe-area inset; installed iOS PWA launch can initially report a short app height. `useMobileViewportHardening.js` now uses the largest reliable installed-iOS-PWA viewport signal for `--app-height` during launch: `window.innerHeight`, `visualViewport.height`, `documentElement.clientHeight`, or `screen.height`. Android and normal browser modes keep the original `window.innerHeight` path.

Keep future fixes in the shared viewport/safe-area layer. Do not add per-screen footer spacing or BottomNav-only hacks for this issue.

Runtime recovery must remain calm after the app has reached the stable boot milestone (`data-app-ready="true"`). Global `error` and `unhandledrejection` handlers may report background failures, but they must not replace the running app with App Recovery or auto-reload for update-like background/preload failures. Startup import failures and render-boundary failures remain the places where blocking recovery/update handling is allowed.


### 2026-06-05 follow-up: PWA update toast presentation alignment

M-PWA-03D keeps deployed-update feedback inside the one shared toast system. The update notice uses the shared warning/system attention format (`!`) and the shared toast action order: neutral `Dismiss` first, positive `Reload` last. M-PWA-03E superseded the temporary preset split by consolidating offline/update defaults into `feedbackToastMaster`, so call sites do not assemble their own variant/copy/action defaults.

See `docs/dev-rule/mobile-pwa-update-toast-presentation-alignment.md` for the implementation record and QA console command.



### 2026-06-06 follow-up: offline deployment recovery stabilization

M-PWA-04C stopped deployment-update recovery from automatically reloading stale chunk/module/preload failures. Live installed-PWA QA showed that an offline deployment mismatch could flicker/retry without a tap. Runtime deployment recovery is now manual-only, reload requests are blocked while offline, and the blocking recovery screen owns the offline copy so the global offline toast does not stack on top of it.

See `docs/dev-rule/mobile-pwa-offline-deployment-recovery-stabilization.md` for the implementation record and manual QA expectations.

## 2026-06-04 shared authenticated chrome refinement

The bottom navigation mask is a shared authenticated app-shell behavior, not a PWA-only workaround.

Layout contract:

- `BottomNav` owns both the floating pill and the solid lower mask behind it.
- The lower mask uses `--system-background` and extends from the bottom edge to approximately half of the bottom nav pill height plus the compact bottom inset.
- The mask must hide together with the bottom nav because composers and other focused flows hide the nav chrome as one unit.
- Do not add screen-specific footer blocks to Today, History, Quick Log, Insights, or Meals to cover content behind the nav.
- The scroll container still needs enough bottom padding so final content can scroll above the nav instead of being trapped behind it.
- `TopNav` visibility is controlled by the shared `ContentFrame` scroll state: show near the top, show on upward scroll, hide on deliberate downward scroll, and reveal again after 5 seconds of idle time.
- `Skip to main content` remains part of the app shell for accessibility, but it must be visually hidden until keyboard focus.


## Shared analysis and onboarding reference preservation

Simulator analysis must use the same approved shared expandable analysis surface as Insights. Do not replace simulator guidance with screen-specific free-floating cards unless the shared analysis component is intentionally changed for every guidance surface.

The Profile Onboarding reference section should remain visible even if the initial onboarding Firestore snapshot is unavailable. Missing onboarding snapshot data is a data/write-read condition and should not silently remove the user-facing reference area.

## M-PWA-03E toast master and iOS icon polish

M-PWA-03E consolidates toast copy/default behavior into the single `feedbackToastMaster` source and removes the transparent padding from the Apple touch icon so iOS installed PWA icons do not show a light border. See `docs/dev-rule/mobile-pwa-toast-master-and-ios-icon-polish.md`.



## M-PWA-04D offline update recovery layout stabilization

M-PWA-04D keeps blocking update/offline recovery visually aligned with the app shell: the recovery card is centered, the primary action is a simple right-aligned `Reload` button with no glow, queued toasts are not stacked over blocking recovery screens, and offline/update toast mounting waits until the authenticated app shell is entered. See `docs/dev-rule/mobile-pwa-offline-update-recovery-layout-stabilization.md`.


## M-PWA-05B startup offline / update recovery hierarchy

Live installed-PWA QA showed that startup offline state, deployment update recovery, and global toasts could still compete. The recovery hierarchy is now explicit: offline startup/recovery wins before update-needed copy, blocking recovery screens do not stack toasts, and passive system toasts mount only after the authenticated app shell is entered.

Implementation record: `docs/dev-rule/mobile-pwa-startup-offline-update-recovery-hierarchy.md`.

## M-PWA-05 mobile/browser automation foundation

M-PWA-05 adds repo-local mobile/browser smoke automation without new package dependencies. `npm run mobile:validate` checks the shared shell/composer/toast/recovery contracts statically, and `npm run test:mobile` runs the mobile smoke Vitest suite against the approved viewport matrix. Playwright/Lighthouse remains deferred until package changes are explicitly approved.

See `docs/dev-rule/mobile-pwa-browser-automation.md` for the implementation record and coverage boundaries.



## M-PWA-05C offline recovery UI unification and icon centering

Live Android/iOS installed-PWA QA confirmed that Android can load the React runtime recovery screen while iOS may fall back to the static service-worker offline page. Both paths now share one approved offline recovery design contract: `OFFLINE`, `You are currently offline.`, `Reconnect, then reload fitmacros.`, `Nothing is queued while offline.`, and a right-aligned `Reload` action. Passive toasts must not appear on blocking startup/recovery screens. Install icons were regenerated so the visible logo mark is centered across Android and iOS assets.

Implementation record: `docs/dev-rule/mobile-pwa-offline-recovery-ui-unification.md`.

## M-PWA-05D reload consistency follow-up

See `docs/dev-rule/mobile-pwa-offline-recovery-reload-consistency.md` for the offline recovery reload consistency contract. Android may reach React recovery while iOS may reach the static fallback, but both paths must keep the same product behavior: no auto-reload on reconnect, Reload disabled until connection is verified, and user-controlled recovery only.

## M-PWA-06 overlay/sheet contract

M-PWA-06 records the shared mobile overlay and sheet contract in `docs/dev-rule/mobile-pwa-shared-overlay-sheet-contract.md`. The phase keeps overlay behavior shared-component-first by moving repeated body/root scroll locking into `useOverlayScrollLock`, connecting it to `DialogOverlay` and `BottomComposer`, and adding `npm run overlay:validate` guardrails. No broad overlay redesign, screen-specific PWA safe-area hacks, package dependency changes, or business logic changes were made.

## M-PWA-08 install prompt productization

M-PWA-08 keeps install productization calm and user-controlled through the approved More > Install App entry point. Local install surface/outcome measurement is recorded for QA/debugging only; analytics/product event semantics remain unchanged. See `docs/dev-rule/mobile-pwa-install-prompt-productization.md`.

