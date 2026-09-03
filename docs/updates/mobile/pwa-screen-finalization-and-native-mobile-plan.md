# fitmacros PWA screen finalization and native mobile readiness

Updated: 2026-06-28

## Purpose

This document records the implemented PWA screen-finalization contract and the remaining native iOS/Android readiness work. It keeps the public browser marketing site separate from authenticated and installed-app experiences without changing the app shell, PublicRouter, Firebase rules, billing, ads, analytics, scanner/camera behavior, onboarding, simulator, or food-logging logic.


## Current execution progress

Completed repo-side phases:

- Phase 0 — source-of-truth intake and safety check.
- Phase 1 — authenticated More cleanup and shared access manifest.
- Phase 2 — PWA/native guest route gate.
- Phase 3 — tests, docs, validation, and guardrails.
- Auth cleanup addendum — restored popup-first Google sign-in for web/PWA sessions after the redirect-missing-user warning reappeared.
- Baseline cleanup addendum — removed stale docs/source/CSS and added baseline guardrails.
- Phase 4 — Capacitor baseline shell is implemented.
- Phase 5A — native Google auth bridge foundation is implemented repo-side.

Not completed:

- Phase 5B — native Firebase iOS/Android app configuration and device QA.
- Phase 6 — native camera strategy.
- Phase 7 — iOS build/TestFlight.
- Phase 8 — Android build/Play internal testing.

Capacitor commands are now available for local native setup. Native Google auth has a repo-side bridge foundation, but native release work remains blocked until Firebase iOS/Android configuration and real-device QA pass.

## Current implemented access contract

| Screen group | Browser guest | Browser authenticated | Installed PWA/native guest | Installed PWA/native authenticated |
| --- | --- | --- | --- | --- |
| Landing `/` | Allowed | Redirects to `/today` | Redirects to `/login` | Redirects to `/today` |
| About, Features, Pricing, Articles, Article detail, Roadmap, Careers | Allowed | Redirects to `/today`; not available in More | Redirects to `/login` | Redirects to `/today`; not available in More |
| Login | Allowed | Redirects to `/today` through existing authenticated routing | Allowed | Redirects to `/today` through existing authenticated routing |
| Terms, Privacy, Cookies | Allowed | Available through authenticated More | Allowed | Available through authenticated More |
| Contact, Feedback, FAQ, Support, Troubleshooting, Status | Allowed | Available through authenticated More | Allowed | Available through authenticated More |
| Delete Account | Allowed | Available through authenticated More | Allowed | Available through authenticated More |
| Install App help | Contextual authenticated More screen | Available through authenticated More | Contextual authenticated More screen | Available through authenticated More |
| Authenticated app screens | Existing guest fallback remains; installed PWA/native guests go to `/login` | Allowed | Redirects to `/login` | Allowed |

## Implemented repository ownership

- `src/legacy-app/authenticatedMoreScreenAccess.js` owns authenticated More screen access rules and the allowed More URL map.
- `src/legacy-app/moreContextScreens.jsx` renders only allowed authenticated More utility/legal/account/support screens and returns `null` for blocked marketing keys and `article:*` keys.
- `src/features/more/MoreOverlay.jsx` no longer renders the COMPANY section for authenticated users.
- `src/lib/pwa/isPwaContext.js` owns installed PWA/native context detection. It checks standalone display mode, iOS standalone launch, and an optional Capacitor native runtime if one is present.
- `src/lib/pwa/pwaRouteGate.js` owns the installed PWA/native guest public-screen allowlist.
- `src/stores/runtimeStore.js` records the boot-time `isPwaContext` value for route resolution and future UI use.
- `src/stores/runtimeStore.selectors.js` exposes `useIsPwaContext` for future components without forcing route hooks to use selector hooks.
- `src/lib/hooks/useRouteResolution.js` applies the access model while keeping `PublicRouter.jsx`, `AuthenticatedShell.jsx`, and `AppShell.jsx` untouched.
- `scripts/validate-pwa-screen-access.mjs` provides a static guardrail for the access contract.

## Preserved behavior

- Regular browser guests can still access marketing and SEO pages.
- Public route manifest entries remain intact for SEO and browser public routing.
- Authenticated app tabs such as Today, History, Quick Log, Insights, Meals, Simulator, Profile, Premium, Notifications, and Admin keep the existing route model.
- More sections APP, HELP & SUPPORT, CONTACT, LEGAL & ACCOUNT, and SETTINGS remain visible.
- Legal, account, support, contact, feedback, FAQ, troubleshooting, status, cookies, privacy, terms, delete-account, and install-app More screens remain available.

## Capacitor baseline status

Phase 4 is now implemented as a repo-side baseline shell. It does not replace the Vite/Vercel/PWA browser workflow and does not complete native release readiness.

Current status:

- `@capacitor/core`, `@capacitor/cli`, `@capacitor/ios`, and `@capacitor/android` are installed.
- `capacitor.config.json` exists at repo root.
- `appId` is `app.fitmacros.app`.
- `appName` is lowercase `fitmacros`.
- `webDir` is `dist`.
- `ios/` and `android/` platform folders are generated.
- Package scripts expose build-before-sync and local open commands.
- `npm run capacitor:validate` guards the baseline.
- `src/lib/pwa/isPwaContext.js` treats Capacitor native runtime as installed-app context.
- Native Google sign-in has a repo-side bridge foundation using `@capacitor-firebase/authentication`, but release remains blocked until Firebase iOS/Android setup and real-device QA pass.
- The current web camera/scanner path remains untouched; native tap-focus, flash, zoom, or scanner bridge work must be a separate approved phase after real device testing.

Detailed local setup steps live in `capacitor-native-baseline.md`.

## Capacitor baseline commands

### Repo commands

```bash
npm ci
npm run build
npm run capacitor:validate
npm run cap:sync
```

### macOS/Xcode-only iOS commands

```bash
npm ci
npm run cap:sync:ios
npm run cap:open:ios
```

Then use Xcode to configure signing, final icons/splash, permission descriptions, Firebase iOS app configuration after native auth is chosen, and TestFlight archive. Do not claim an iOS build unless Xcode has actually built it locally.

### Android Studio/Android SDK commands

```bash
npm ci
npm run cap:sync:android
npm run cap:open:android
```

Then use Android Studio to finish Gradle sync, configure signing, final icons/splash, permissions, Firebase Android app configuration after native auth is chosen, emulator/device testing, and internal test track build. Do not claim an Android build unless Android Studio/Gradle has actually built it locally.

## Native release blockers

Before TestFlight or Google Play internal release:

1. Complete Firebase iOS/Android configuration for the repo-side native Google bridge.
2. Register iOS and Android apps in Firebase with final bundle/package identifiers.
3. Document OAuth client IDs, iOS URL schemes or reversed client ID setup, Android SHA fingerprints, redirect/deep-link behavior where applicable, and sign-out behavior.
4. Verify camera/scanner behavior on real iOS and Android devices before deciding whether a native camera bridge is necessary.
5. Replace placeholder native icons/splash assets before store submission.
6. Complete App Store privacy details and Google Play Data safety declarations from the real data and SDK inventory.

## Validation for this phase

Run where available:

```bash
npm ci --no-audit --prefer-offline --ignore-scripts --no-fund --loglevel=error
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run test
npm run build
npm run seo:validate
npm run pwa:runtime
npm run pwa:screen-access
npm run install:validate
npm run overlay:validate
npm run mobile:validate
npm run baseline:validate
npm run capacitor:validate
```

Deployment requirement after Phase 4:

- Firebase Functions deploy: No
- Firestore rules deploy: No
- Storage rules deploy: No
- Firestore indexes deploy: No
- Frontend deploy: Optional/Yes if publishing this repo state to Vercel
- Capacitor sync required: Yes for local native project refreshes after web changes
- iOS native rebuild required: Yes locally before TestFlight/internal device validation
- Android native rebuild required: Yes locally before Play/internal device validation
