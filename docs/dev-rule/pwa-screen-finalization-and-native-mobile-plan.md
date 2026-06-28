# fitmacros PWA screen finalization and native mobile readiness

Updated: 2026-06-27

## Purpose

This document records the implemented PWA screen-finalization contract and the remaining native iOS/Android readiness work. It keeps the public browser marketing site separate from authenticated and installed-app experiences without changing the app shell, PublicRouter, Firebase rules, billing, ads, analytics, scanner/camera behavior, onboarding, simulator, or food-logging logic.


## Current execution progress

Completed repo-side phases:

- Phase 0 — source-of-truth intake and safety check.
- Phase 1 — authenticated More cleanup and shared access manifest.
- Phase 2 — PWA/native guest route gate.
- Phase 3 — tests, docs, validation, and guardrails.
- Auth cleanup addendum — restored popup-first Google sign-in for web/PWA sessions after the redirect-missing-user warning reappeared.

Not started:

- Phase 4 / M1 — Capacitor baseline install.
- Phase 5 / M3 — native auth strategy.
- Phase 6 / M4 — native camera strategy.
- Phase 7 / M5 — iOS build/TestFlight.
- Phase 8 / M6 — Android build/Play internal testing.

Do **not** run Capacitor commands from this document until the Google sign-in popup behavior is verified on staging/production browser and installed PWA.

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

- `src/app/authenticatedMoreScreenAccess.js` owns authenticated More screen access rules and the allowed More URL map.
- `src/app/moreContextScreens.jsx` renders only allowed authenticated More utility/legal/account/support screens and returns `null` for blocked marketing keys and `article:*` keys.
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

## Capacitor readiness status

Capacitor native platform folders and dependencies are intentionally not added in this phase. The current phase is frontend-only route/access hardening. Native baseline work should start only after this route gate is reviewed and approved.

Current status:

- `@capacitor/core`, `@capacitor/cli`, `@capacitor/ios`, and `@capacitor/android` are not installed.
- No `capacitor.config.*`, `ios/`, or `android/` folders are present from this phase.
- The existing Vite/Vercel/PWA browser workflow remains unchanged.
- Native Google sign-in remains a release blocker because Android/iOS WebViews cannot be assumed to support the current web/PWA popup-first sign-in flow.
- The current web camera/scanner path remains untouched; native tap-focus, flash, zoom, or scanner bridge work must be a separate approved phase after real device testing.

## Future Capacitor baseline commands

Run these only after the PWA screen-finalization phase and current web/PWA Google sign-in are both verified, and after the Capacitor app identifier is chosen.

### Repo commands

```bash
npm install @capacitor/core
npm install -D @capacitor/cli
npm install @capacitor/ios @capacitor/android
npm run build
npx cap init fitmacros app.fitmacros.app --web-dir dist
npx cap add ios
npx cap add android
npx cap sync
```

If `capacitor.config.ts` is created manually instead of using `npx cap init`, it must set:

```ts
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.fitmacros.app',
  appName: 'fitmacros',
  webDir: 'dist',
};

export default config;
```

### macOS/Xcode-only iOS commands

```bash
npm run build
npx cap sync ios
npx cap open ios
```

Then use Xcode to configure the final bundle ID, signing team, icons, splash, permissions, URL schemes/deep links, Firebase iOS app configuration, and TestFlight archive.

### Android Studio/Android SDK commands

```bash
npm run build
npx cap sync android
npx cap open android
```

Then use Android Studio to configure the final application ID, signing, icons, splash, permissions, deep links, Firebase Android app configuration, emulator/device testing, and internal test track build.

## Native release blockers

Before TestFlight or Google Play internal release:

1. Choose and implement a native-safe authentication strategy: native Firebase/Google bridge, system-browser OAuth handoff with deep-link return, or a production-ready email magic-link fallback.
2. Register iOS and Android apps in Firebase with final bundle/package identifiers.
3. Document OAuth client IDs, iOS URL schemes, Android SHA fingerprints, redirect/deep-link behavior, and sign-out behavior.
4. Verify camera/scanner behavior on real iOS and Android devices before deciding whether a native camera bridge is necessary.
5. Complete App Store privacy details and Google Play Data safety declarations from the real data and SDK inventory.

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
```

Deployment requirement for this phase:

- Firebase Functions deploy: No
- Firestore rules deploy: No
- Storage rules deploy: No
- Firestore indexes deploy: No
- Frontend deploy: Yes
- Capacitor sync required: No
- iOS native rebuild required: No
- Android native rebuild required: No
