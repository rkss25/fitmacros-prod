# Native Phase 5 billing separation and RevenueCat Test Store integration

Date: 2026-07-03

## Status

Native Phase 5A billing separation guardrails remain implemented, and Native Phase 5B RevenueCat Test Store integration is now implemented repo-side.

This phase activates the client-side native RevenueCat boundary for Capacitor iOS/Android Test Store validation only. It does not claim production native billing readiness, does not add RevenueCat webhooks, and does not make the client UI the source of truth for Premium access.

## Source-of-truth context

- Web/PWA subscriptions continue to use Paddle.
- Paddle remains the web/PWA billing provider.
- RevenueCat is the native billing provider for Capacitor iOS/Android runtime.
- Shared premium access continues to be read from Firebase/Firestore entitlement state at `users/{uid}/entitlements/premium`.
- Client UI still does not write premium entitlement documents directly.
- Paddle billing Functions remain web-only and continue to reject Capacitor native origins.
- RevenueCat Test Store is used for this phase; real App Store / Google Play products remain pending.

## What changed in Phase 5A

- Added a shared billing runtime policy helper at `src/lib/billing/billingRuntime.js`.
- Added the initial RevenueCat public configuration scaffold at `src/lib/billing/revenueCatConfig.js`.
- Updated the Premium screen so native runtime does not launch Paddle checkout or Paddle portal flows.
- Updated the Profile subscription section so native runtime does not open Paddle customer portal windows and avoids Paddle-specific billing-cycle copy.
- Added tests proving browser/PWA Paddle behavior remains available while Capacitor native runtime does not call Paddle checkout or portal actions.
- Added `npm run native:phase5a:validate` guardrails.

## What changed in Phase 5B

- Installed the official `@revenuecat/purchases-capacitor` SDK for native iOS/Android purchase testing.
- Completed the public RevenueCat config boundary for the current Test Store setup:
  - `VITE_REVENUECAT_TEST_STORE_API_KEY`
  - `VITE_REVENUECAT_IOS_PUBLIC_API_KEY`
  - `VITE_REVENUECAT_ANDROID_PUBLIC_API_KEY`
  - `VITE_REVENUECAT_OFFERING_ID`
  - `VITE_REVENUECAT_PREMIUM_ENTITLEMENT_ID`
  - `VITE_REVENUECAT_MONTHLY_PACKAGE_ID`
  - `VITE_REVENUECAT_ANNUAL_PACKAGE_ID`
- Added `src/lib/billing/revenueCatNativeBilling.js` as the native-only RevenueCat service layer.
- Kept the RevenueCat SDK import dynamic and inside the billing service so web/PWA runtime does not initialize RevenueCat.
- Fetches RevenueCat offering `default` and reads packages `$rc_monthly` and `$rc_annual`.
- Uses the signed-in Firebase Auth UID as the RevenueCat app user ID when initializing native billing.
- Added native purchase and Restore Purchases actions for Capacitor runtime.
- Updated Premium pricing copy to match the current dashboard setup: `$4.99` monthly and `$39.99` annual.
- Added `npm run native:phase5b:validate`, wired `npm run native:phase5:validate` to Phase 5B, and added focused RevenueCat service/Premium screen tests.

## Billing provider boundaries

Paddle remains the web/PWA billing provider.

RevenueCat is the native billing provider.

Firebase/Firestore remains the shared entitlement provider for app-side premium gating.

Client UI still does not write premium entitlement documents directly.

RevenueCat purchase and restore results may refresh local billing snapshots, but the durable app-wide Premium entitlement remains the backend-owned Firestore document at `users/{uid}/entitlements/premium`.

## RevenueCat Test Store configuration

Current repo config is aligned to the RevenueCat dashboard setup:

- Offering identifier: `default`
- Entitlement identifier: `premium`
- Monthly package identifier: `$rc_monthly`
- Annual package identifier: `$rc_annual`
- Monthly product identifier: `fitmacros_premium_monthly`
- Annual product identifier: `fitmacros_premium_annual`

The Test Store public SDK key is stored in the Vite public environment config for native test builds. It is a client SDK key, not a RevenueCat secret API key.

Do not add RevenueCat secret API keys to frontend, native, or Vite public env files.

Before production native billing, replace Test Store-only validation with real App Store and Google Play products, platform-specific public SDK keys, sandbox testing, store review checks, and a backend entitlement sync strategy.

## User-facing native behavior

Inside Capacitor native runtime:

- free users can view Premium benefits and native package pricing loaded from RevenueCat when configured
- checkout buttons call RevenueCat native purchase APIs instead of Paddle
- restore purchases is available as a user-triggered native action
- after purchase or restore, fitmacros refreshes account access but does not directly grant Firestore entitlement from UI
- if native offerings cannot load, native checkout remains disabled with an honest temporary-unavailable message

Inside web/PWA runtime:

- Paddle checkout remains available
- Paddle customer portal remains available
- RevenueCat is not initialized
- existing premium entitlement sync behavior is preserved

## Files intentionally not changed

- Firebase Functions were not changed.
- Firestore rules were not changed.
- Storage rules were not changed.
- Firestore indexes were not changed.
- Paddle Functions and webhook behavior were not changed.
- RevenueCat webhooks were not added.
- Backend entitlement sync was not added.
- `src/domain/subscription.js` entitlement interpretation was not changed.
- Android Gradle, Kotlin, Firebase runtime, and Capacitor major versions were not changed.
- Android `launchMode` was not changed in this phase.

## Validation

Phase validators:

```bash
npm run native:phase5a:validate
npm run native:phase5b:validate
npm run native:phase5:validate
```

Relevant broader validation:

```bash
npm run domain:validate
npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run button:validate
npm run baseline:validate
npm run native:phase4:validate
npm run native:validate
npm run pwa:runtime
npm run pwa:validate
npm run mobile:validate
npm run readiness:firebase-entrypoints
npm run build
npm run cap:sync
```

## Deployment and sync

- Firebase Functions deploy: not required for Phase 5B.
- Firestore rules deploy: not required for Phase 5B.
- Storage rules deploy: not required for Phase 5B.
- Firestore indexes deploy: not required for Phase 5B.
- Vercel deploy: required after approval because frontend source, docs, package files, and bundled web assets changed.
- `npm install`: required because a native dependency was added.
- `npm run cap:sync`: required before native iOS/Android verification because a native plugin and frontend source changed.
- Xcode rebuild: required after `npm run cap:sync` for iOS native verification.
- Android Studio rebuild: required after `npm run cap:sync` for Android native verification.

## Manual native test plan

Run this after syncing the updated repo locally and rebuilding native apps:

- iOS simulator/device:
  - app opens
  - Google sign-in still works
  - Premium screen shows RevenueCat native monthly/annual offerings
  - Paddle web checkout does not open in native runtime
  - Restore Purchases button exists and runs from user interaction
- Android simulator/device:
  - same native checks
- Web/PWA:
  - Premium screen still uses Paddle test flow
  - RevenueCat does not initialize
  - no web console errors from native-only imports

## Known Phase 5B limitation

Native purchases are Test Store validation only. App-wide Premium unlock still depends on the existing Firestore entitlement read path. Production-ready native purchases require a later approved backend RevenueCat webhook / entitlement sync phase.

RevenueCat recommends Android purchase flows use `standard` or `singleTop` launch mode. The current Android manifest still uses `singleTask`; this was intentionally not changed in Phase 5B because it can affect native app launch/deep-link behavior and should be approved as a focused native manifest change.
