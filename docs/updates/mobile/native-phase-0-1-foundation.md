# fitmacros native Phase 0/1 foundation checkpoint

Updated: 2026-07-01

## Purpose

This document records the implementation checkpoint for the first two phases from the Native App Readiness / Capacitor Development Audit:

- Phase 0: verification and cleanup guardrails
- Phase 1: Capacitor/native foundation stabilization

Phase 0/1 native foundation guardrails are implemented as repo tooling and documentation only. This pass intentionally does not change app runtime behavior, authentication behavior, Firebase rules/functions, billing, analytics, ads, onboarding persistence, simulator math, food logging, profile logic, route behavior, shared UI behavior, skeleton behavior, composer behavior, or native provider behavior.

## Implemented in this checkpoint

- Added `npm run native:phase01:validate` as the one-command Phase 0/1 repo guardrail.
- Added `scripts/validate-native-phase-01.mjs` to validate that the native foundation remains aligned without requiring Xcode or Android Studio.
- Strengthened the local native ZIP sync helper so it runs the Phase 0/1 guardrail before build and again after `cap:sync` cleanup.
- Updated restore-helper guidance so a restored local native repo is validated with the same Phase 0/1 guardrail.
- Documented the exact local-native workflow and release blockers so future native work starts from verified foundations instead of moving directly into provider, billing, or store-release changes.

## What the new validator checks

`npm run native:phase01:validate` runs the existing baseline checks and then verifies Phase 0/1-specific native guardrails:

- no generated root artifacts are present through `baseline:validate`
- Capacitor package scripts remain build-before-sync
- root, iOS-bundled, and Android-bundled Capacitor configs stay aligned
- Firebase Authentication remains configured in bridge mode with `skipNativeAuth: true`
- iOS and Android bundled public asset file lists remain matched
- native Firebase config files remain present for iOS and Android
- iOS `Info.plist` still contains the reversed Google client ID URL scheme from `GoogleService-Info.plist`
- Android keeps the Capacitor shell `INTERNET` permission
- local native sync/restore helpers keep backup, `.git` preservation, generated-artifact exclusion, native Firebase config verification, build, validation, `cap:sync`, and `dist` cleanup behavior
- active docs and changelog record this Phase 0/1 checkpoint

## Local native workflow after this checkpoint

Use the ZIP sync helper when refreshing the local Mac native repo from a delivered full repo ZIP:

```bash
ZIP="$HOME/Downloads/<latest-full-repo>.zip"

unzip -p "$ZIP" scripts/sync-local-native-repo-from-zip.sh > /tmp/fitmacros-sync-local-native-repo.sh
chmod +x /tmp/fitmacros-sync-local-native-repo.sh

FITMACROS_OPEN_PLATFORM=both /tmp/fitmacros-sync-local-native-repo.sh "$ZIP"
```

The helper backs up the existing local native repo, replaces the repo from the ZIP while preserving local `.git`, installs root and Functions dependencies separately, runs validation, builds the Vite app, runs Capacitor sync, removes root `dist`, validates the cleaned repo again, and opens native IDEs when available.

Do not run `npm run cap:sync` from StackBlitz as the normal office workflow. Capacitor sync belongs in the local Mac/native workflow because it refreshes native platform bundled assets and can require native tooling.

## Manual local validation sequence

Use this sequence when not using the ZIP sync helper:

```bash
cd "/Users/rkss25/myFiles/Micro SaaS/fitmacros/Local Native/fitmacros"

rm -rf dist

npm install
cd functions
npm install
cd ..

npm run lint
npm run lint:typography
npm run lint:typography:contrast
npm run button:validate
npm run baseline:validate
npm run native:phase01:validate
npm run native:validate

npm run build
npm run pwa:runtime
npm run pwa:validate
npm run mobile:validate
npm run capacitor:validate
npm run native:validate
npm run cap:sync

rm -rf dist

npm run baseline:validate
npm run native:phase01:validate
npm run native:validate
```

Then open native IDEs as needed:

```bash
npx cap open ios
npx cap open android
```

## Strict boundaries for this phase

Do not implement native auth hardening in this phase.

Do not change:

- native Google auth bridge internals
- browser/PWA Google popup resolver behavior
- Facebook sign-in release status
- email magic-link release status
- Firebase Functions, Firestore rules, Storage rules, or indexes
- Paddle/billing entitlement behavior
- ads, analytics, or consent behavior
- simulator math, food logging, onboarding persistence, profile logic, or route behavior
- approved shared Button/IconButton, spinner, toast, skeleton, composer, More menu, ActionMenu, chart popover, or motion behavior

## What is still not release-ready

This Phase 0/1 checkpoint does not make the native app store-ready. The following remain separate future phases:

- native auth hardening beyond current Google simulator/emulator verification
- Facebook native provider completion
- email magic-link direct return-to-app handling
- iOS universal links / Android App Links
- backend native-origin validation and any required Functions origin changes
- native billing / App Store / Play Store policy strategy
- native analytics/ads/consent strategy
- real-device iPhone and Android QA
- TestFlight / Play internal testing signing and release preparation

## Deployment and sync status

- Firebase Functions deploy needed: No
- Firestore rules deploy needed: No
- Storage rules deploy needed: No
- Firestore indexes deploy needed: No
- Frontend GitHub → Vercel deploy needed: Optional if committing this docs/scripts checkpoint to the browser repo; no runtime UI behavior changed
- Native iOS/Android resync needed: Yes, only for refreshing the local native repo/tooling from the delivered ZIP; this pass does not require an app-store binary update by itself
