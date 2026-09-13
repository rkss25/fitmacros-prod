# fitmacros native release readiness

## 2026-09-13 post-Phase-2K validation update

The root dependency lock is now reconciled from the accepted Phase 2A–2K `package.json`, and Vercel clean `npm ci` succeeds. The first Expo web/static-export replay exposed a native-provider leak through the base protected route; `NativeProductRuntime.web.tsx` now prevents web route evaluation from initializing native RevenueCat/RNFirebase providers, with Phase 2I/2J source regression guards. Post-fix web replay and all native/device/provider/store/privacy/Firebase-deployment gates remain pending; Phase 2L is still blocked. Historical sections below that say root lock reconciliation is pending describe their earlier checkpoint and are superseded by this update for current state.


Updated: 2026-06-30

## Current verified state

- Browser/Vercel deployment remains working after the native Google auth handoff changes.
- iOS simulator Google login is verified working.
- Android emulator Google login is verified working after local Android debug fingerprint setup.
- Capacitor still bundles the built Vite app into `ios/App/App/public` and `android/app/src/main/assets/public` during `npm run cap:sync`.
- The native app does not automatically consume Vercel's currently deployed web bundle.

## Current release status

Native release remains blocked until full provider/device QA passes.

The current app can be used for local simulator/emulator validation, but store submission should wait for real-device testing and final provider decisions.

## What requires a new native binary

These changes require an iOS/Android rebuild and store/TestFlight/Play update:

- adding or removing Capacitor plugins
- changing native iOS/Android files
- changing bundle ID/package ID
- changing `GoogleService-Info.plist` or `google-services.json`
- changing URL schemes, universal links, app links, or intent filters
- changing permissions, app capabilities, native Firebase setup, icons, splash, signing, or store metadata
- adding native Facebook or magic-link deep-link handling

## What could later use live updates

A future live-update system could potentially deliver binary-compatible web-layer changes such as React, JavaScript, CSS, static assets, and copy changes without a store resubmission.

Live updates are not configured yet. Until that is deliberately implemented, the native apps must be rebuilt/resynced and redistributed for app users to receive web-layer changes inside the native shell.

## Signing and fingerprint notes

Android has separate fingerprint concerns:

- Debug SHA-1/SHA-256: local emulator/device debug builds
- Release SHA-1/SHA-256: locally signed release builds
- Play App Signing SHA-1/SHA-256: Play Store distributed builds after Play Console setup

The Android emulator success only proves the current debug path. Play/internal testing will need release/Play fingerprints added to Firebase when that release path is created.

## Real-device checklist

Before TestFlight or Play internal testing:

1. Install on a real iPhone from Xcode.
2. Verify Google login, logout, login again, app restart, and failed/cancelled login recovery.
3. Install on a real Android device or clean emulator.
4. Verify Google login, logout, login again, app restart, and failed/cancelled login recovery.
5. Confirm Facebook and email magic-link buttons are visible in native for pre-release testing, but still documented as unverified.
6. Confirm browser/PWA Facebook and email magic-link behavior was not regressed.
7. Run `npm run native:validate`, `npm run capacitor:validate`, and the normal build/mobile validation sequence.

## Recommended local validation sequence

```bash
cd "$HOME/myFiles/Micro SaaS/fitmacros/Local Native/fitmacros"

rm -rf dist

npm install
cd functions
npm install
cd ..

npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run baseline:validate
npm run native:validate
npm run build
npm run pwa:runtime
npm run mobile:validate
npm run capacitor:validate
npm run native:validate
npm run cap:sync

rm -rf dist
```

Then open native IDEs as needed:

```bash
npx cap open ios
npx cap open android
```


## 2026-07-01 Phase 0/1 foundation checkpoint

Phase 0/1 foundation checkpoint is implemented as repo guardrails and local-native workflow documentation. It does not make the native app release-ready.

Use the new guardrail before native foundation changes and after local `cap:sync` cleanup:

```bash
npm run native:phase01:validate
```

Release blockers that remain unchanged:

- real-device iPhone and Android Google auth QA
- Facebook native provider verification
- email magic-link direct return-to-app handling
- iOS universal links / Android App Links
- backend/native-origin validation
- native billing policy and implementation strategy
- native analytics, ads, consent, privacy, and store-disclosure strategy
- TestFlight / Play internal testing signing and binary release validation

Deployment status for this checkpoint:

- Firebase Functions deploy: No
- Firestore rules deploy: No
- Storage rules deploy: No
- Firestore indexes deploy: No
- Frontend deploy: Optional if committing docs/scripts to GitHub/Vercel
- Native iOS/Android resync: Yes only when refreshing the local native repo/tooling from the delivered ZIP; not because app runtime behavior changed


## 2026-07-01 Phase 2 native auth hardening checkpoint

Phase 2 adds a native-auth startup guardrail and strengthens iOS native Firebase initialization without changing release-sensitive provider policy. The native app is still not store-release-ready.

Before any release track, retest Google sign-in on the newest synced native build, then keep Facebook and email magic link marked testing-only until their native setup and return flows are completed.


## 2026-07-01 Phase 2B iOS native Firebase init correction

Phase 2B narrows the iOS native Firebase startup guard so the app delegate configures Firebase without querying Firebase app state before configuration. This is a native-auth hardening correction only. It does not make the native app store-release-ready and does not change billing, ads, analytics, backend rules, or provider release policy.


## 2026-07-01 Phase 3 native UI shell checkpoint

Phase 3 adds shared native/mobile shell hardening only. It does not change auth, Firebase backend, billing, ads, analytics, food logging, simulator math, or profile data logic.

The implemented shell work is safe to carry into internal native testing, but it does not make the app store-ready. Continue to treat billing policy, deep links, native email magic-link return, Facebook native verification, app icons/splash, store privacy details, and real-device QA as release blockers.


## 2026-07-01 Phase 3C native keyboard checkpoint

Phase 3C adds the official Capacitor Keyboard plugin as the primary native keyboard source of truth for keyboard show/hide events and iOS/Android keyboard shell behavior. The previous focused-input fallback remains as a backup for simulator and hardware-keyboard sessions.

This improves native shell readiness, but it does not make the app store-ready. Real-device keyboard QA is still required on iPhone and Android hardware, especially for search fields, composer forms, login forms, and any scanner/file input flows.


## 2026-07-02 Phase 4 Firebase/backend/native compatibility checkpoint

Native Phase 4 hardened backend HTTP Function origin handling for `capacitor://localhost` and no-port `http://localhost` where the endpoint is native-appropriate. This improves native compatibility for account deletion/status, scanner/quota, meal-image, admin, observability, welcome email, public submissions, and user-triggered auto-log sync after Firebase Functions are redeployed with the updated environment allowlist.

Paddle billing remains web-only for Phase 5 and is not native release-ready. No Firestore rules, Storage rules, or indexes changed in this phase.

## 2026-09-13 Universal React Native Phase 2J–2K source checkpoint

Native analytics/Crashlytics/notifications/consent (Phase 2J) and native AdMob (Phase 2K) are implemented at source level under the user-authorized validation deferral. This is not runtime/release evidence. Phase 2J changes Firebase Functions and therefore requires a tested backend deployment before native notification registration/delivery can be relied upon. Both phases add native dependencies and require root lock reconciliation plus fresh CNG/native builds. Real-device notification delivery, consent behavior, UMP/ATT, AdMob test/live configuration, accessibility and App Store/Play privacy disclosures remain open release gates.
