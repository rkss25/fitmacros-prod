# Phase 2M source preparation

**Date:** 2026-09-14  
**Workflow:** Workflow 1 — StackBlitz/GitHub-backed source implementation  
**Classification:** PHASE 2 SOURCE IMPLEMENTATION COMPLETE — Phase 2M runtime/release gate remains OPEN

## Purpose

Phase 2M is the native release evidence gate. Workflow 1 can prepare source, validators, release checklists and user-facing product flows, but it cannot prove native install/launch, real-device behavior, accessibility, signing/deep links, store/provider configuration, internal distribution or production release readiness.

## Source preparation completed

- Added a Phase 2M source-preparation validator chained to the full accepted Phase 2A–2L + Increment 2 parity source validation.
- The validator protects the accepted native Profile photo/quota/account lifecycle/More owners and prevents those repositories from drifting back to pending.
- Production RevenueCat remains fail-closed: Test Store fallback is not allowed in production and missing platform public SDK keys prevent active production billing configuration.
- Live AdMob remains fail-closed: live mode is explicit opt-in and requires configured platform App ID plus placement unit ID before a live placement is considered configured.
- Removed migration-phase copy from the normal native public route surface.
- Replaced the Expo not-found migration placeholder with a durable fitmacros Page not found state and Home recovery action.
- Updated release/privacy/status/checkpoint/parity/risk/evidence documentation for the newest source state.
- Added repository-owned Maestro Phase 2M smoke flows for auth entry, authenticated core navigation, Profile/account surfaces, native integration surfaces, camera-permission fallback, and Android airplane-mode shell recovery without embedding credentials or a production auth bypass.
- Added an executable Phase 2M release-evidence gate that refuses to pass while any required build/device/accessibility/provider/store/backend/distribution evidence remains open.

## Deliberately open Phase 2M evidence

The following remain **DEFERRED — Workflow 2** or otherwise external:

- clean dependency install / strict TypeScript / dependency-backed focused tests (a clean `npm ci --ignore-scripts` attempt in this AI workspace timed out before completion; the partial install was removed);
- clean CNG generation and current iOS/Android application compile after `expo-image-picker`;
- Android APK install + `/today` smoke and equivalent iOS Simulator launch;
- current iPhone + representative Android real-device QA;
- network loss/recovery, auth lifecycle, onboarding, logging, history, composers, keyboard, meals, Insights, Premium/restore, links and permissions;
- VoiceOver/TalkBack, dynamic type, reduced motion and touch-target QA;
- EAS development/preview builds and production signing/provider association evidence;
- RevenueCat real store products/purchase/restore/webhook propagation;
- notifications/APNs/FCM delivery;
- native Analytics/Crashlytics consent-aware delivery;
- AdMob live inventory/UMP/ATT/test-device/privacy verification;
- full Functions suite followed by any explicitly authorized Firebase deployment and post-deploy verification;
- TestFlight and Play internal testing;
- final store production submission.

## Truth label

`PHASE 2 SOURCE IMPLEMENTATION COMPLETE` does not mean `Phase 2M PASS`. The repository is now prepared for the Workflow 2 evidence campaign; release readiness remains open until the master-plan native release gate is satisfied.
