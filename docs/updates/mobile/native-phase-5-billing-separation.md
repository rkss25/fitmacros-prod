# Native Phase 5A billing separation guardrails

Date: 2026-07-02

## Status

Phase 5A native billing separation guardrails are implemented.

This phase is intentionally limited to billing surface separation and RevenueCat-ready configuration documentation. It does not activate native purchases.

## Source-of-truth context

- Web/PWA subscriptions continue to use Paddle.
- Native iOS/Android subscriptions are planned to use RevenueCat with App Store and Google Play billing.
- Shared premium access continues to be read from Firebase/Firestore entitlement state at `users/{uid}/entitlements/premium`.
- Client UI still does not write premium entitlement documents directly.
- Paddle billing Functions remain web-only and continue to reject Capacitor native origins.

## What changed

- Added a shared billing runtime policy helper at `src/lib/billing/billingRuntime.js`.
- Added a RevenueCat public configuration scaffold at `src/lib/billing/revenueCatConfig.js`.
- Updated the Premium screen so native runtime shows native billing preparation copy and does not launch Paddle checkout or Paddle portal flows.
- Updated the Profile subscription section so native runtime does not open Paddle customer portal windows and avoids Paddle-specific billing-cycle copy.
- Added tests proving browser/PWA Paddle behavior remains available while Capacitor native runtime does not call Paddle checkout or portal actions.
- Added `npm run native:phase5a:validate` and `npm run native:phase5:validate` guardrails.

## Billing provider boundaries

Paddle remains the web/PWA billing provider.

RevenueCat is documented as the planned native billing provider.

Firebase/Firestore remains the shared entitlement provider for app-side premium gating.

Native purchases are not active in Phase 5A.

## RevenueCat configuration scaffold

The repo now documents the explicit public client configuration keys required before Phase 5B can activate a native purchase implementation:

- `VITE_REVENUECAT_IOS_PUBLIC_API_KEY`
- `VITE_REVENUECAT_ANDROID_PUBLIC_API_KEY`
- `VITE_REVENUECAT_PREMIUM_ENTITLEMENT_ID`
- `VITE_REVENUECAT_IOS_PREMIUM_MONTHLY_PRODUCT_ID`
- `VITE_REVENUECAT_IOS_PREMIUM_ANNUAL_PRODUCT_ID`
- `VITE_REVENUECAT_ANDROID_PREMIUM_MONTHLY_PRODUCT_ID`
- `VITE_REVENUECAT_ANDROID_PREMIUM_ANNUAL_PRODUCT_ID`

These values are not secrets. They are Vite public client configuration values and must still be treated as client-bundled values.

Phase 5A does not add server-side RevenueCat API secrets, RevenueCat webhooks, native purchase packages, StoreKit product calls, Google Play Billing calls, or direct entitlement writes from UI.

## User-facing native behavior

Inside Capacitor native runtime:

- free users can view Premium benefits and pricing context, but the screen states that native billing is being prepared
- checkout buttons are disabled and do not call Paddle
- already-premium users can see synced premium access, but subscription management points to web management until native billing is active
- Profile subscription management does not open Paddle customer portal windows from native runtime

Inside web/PWA runtime:

- Paddle checkout remains available
- Paddle customer portal remains available
- existing premium entitlement sync behavior is preserved

## Files intentionally not changed

- Firebase Functions were not changed.
- Firestore rules were not changed.
- Storage rules were not changed.
- Firestore indexes were not changed.
- Paddle Functions and webhook behavior were not changed.
- `src/domain/subscription.js` entitlement interpretation was not changed.
- Capacitor native dependency versions were not changed.
- Android Gradle, Kotlin, Firebase runtime, and Capacitor major versions were not changed.

## Validation

Phase validator:

```bash
npm run native:phase5a:validate
```

Relevant broader validation:

```bash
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
```

## Deployment and sync

- Firebase Functions deploy: not required for Phase 5A.
- Firestore rules deploy: not required for Phase 5A.
- Storage rules deploy: not required for Phase 5A.
- Firestore indexes deploy: not required for Phase 5A.
- Vercel deploy: required after approval because frontend source changed.
- `npm run cap:sync`: required before native iOS/Android verification because frontend source changed.
- Xcode rebuild: required after `npm run cap:sync` for iOS native verification.
- Android Studio rebuild: required after `npm run cap:sync` for Android native verification.

Manual PWA/iOS/Android testing deferred.

## Phase 5B requirements before activation

Before native purchases are activated, Phase 5B must explicitly define and validate:

- RevenueCat package/plugin decision
- iOS public API key
- Android public API key
- RevenueCat entitlement identifier
- App Store monthly and annual product IDs
- Play Store monthly and annual product IDs
- native restore purchases behavior
- backend entitlement sync strategy
- RevenueCat webhook handling if backend sync is implemented
- sandbox purchase testing on iOS and Android
- failure and fallback behavior
- app-store policy copy and review notes

Do not claim native purchases work until sandbox flows are manually tested on iOS and Android.
