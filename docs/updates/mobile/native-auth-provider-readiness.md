# fitmacros native auth provider readiness

> Migration supersession — 2026-09-11: the historical Capacitor-native provider notes below are retained as legacy evidence only. The active forward repository is Expo-owned, and current Phase 2B native auth work uses the Expo/RNFirebase architecture described in `docs/migration/react-native/PHASE-2B-NATIVE-AUTH-LINKS.md`. Development Firebase client registration for `app.fitmacros.app.dev` is configured; provider runtime activation and device QA remain pending.

Updated: 2026-07-01

## Purpose

This document records the current provider-by-provider readiness status for fitmacros browser/PWA, iOS native, and Android native authentication.

It intentionally separates verified behavior from repo-side availability so future work does not accidentally treat every visible auth provider as production-ready on native.

## Current matrix

| Provider | Browser / PWA | iOS native | Android native |
| --- | --- | --- | --- |
| Google | Browser/PWA popup path preserved; retest recommended before web deploy | Simulator/emulator verified after Phase 2B; real-device QA still required | Simulator/emulator verified after Phase 2B; real-device QA still required |
| Facebook | Browser path exists; external config still needs production validation | Enabled for testing; not verified | Enabled for testing; not verified |
| Email magic link | Browser path exists; deployment validation still required | Enabled for testing; return-to-app not implemented | Enabled for testing; return-to-app not implemented |

## Current native policy

Native app sign-in keeps all visible providers available during the pre-release testing phase so Facebook and email magic-link behavior can be exercised later on iOS and Android.

This is intentionally not a release-ready claim. Google is the only native auth provider with simulator/emulator verification after Phase 2B. Facebook and email magic link are enabled for exploratory testing and must still pass provider-specific setup and device QA before any native release.

Browser/PWA behavior remains unchanged: browser Facebook and browser email magic-link actions still use the existing shared Firebase auth functions.

## Verified Google native scope

Google native sign-in had prior verification for:

- iOS simulator Google login through the Capacitor Firebase Authentication plugin
- Android emulator Google login after the Android debug SHA fingerprints were added to Firebase and `android/app/google-services.json` was refreshed locally
- Firebase JS Auth handoff after the native Google provider returns Google credentials

Google native sign-in still needs real-device QA before store release:

- real iPhone install and login
- real Android install and login
- logout/login-again cycle
- app restart session restoration
- failed/cancelled-login recovery

## Facebook native follow-up checklist

Facebook is visible/clickable in native for testing, but do not mark it release-ready until these are verified:

1. Firebase Authentication Facebook provider is enabled and production-ready.
2. Meta/Facebook app has the iOS bundle ID `app.fitmacros.app` configured.
3. Meta/Facebook app has the Android package name `app.fitmacros.app` configured.
4. Android debug, release, and Play App Signing key hashes are configured where required.
5. iOS `Info.plist` and Android manifest requirements are verified against the final Facebook SDK/provider approach.
6. Capacitor/browser popup behavior inside native WebView is tested, or a native Facebook credential bridge is implemented in the shared auth layer.
7. Returned Facebook credentials sign into Firebase JS Auth, preserving Firebase JS Auth as the app source of truth.
8. Browser/PWA Facebook popup behavior still passes regression tests.
9. iOS simulator/device and Android emulator/device login/logout flows are tested.

## Email magic-link native follow-up checklist

Email magic link is visible/clickable in native for testing. Native requests now use the secure production HTTPS login return URL instead of a `capacitor://` return URL so the backend can send a valid link.

The current native email-link path is still not release-ready because it does not return directly into the installed native app yet. Do not mark email magic link release-ready until the return-to-app path is designed and tested:

1. Confirm the intended native email link return URL.
2. Configure iOS universal links or an approved app URL scheme.
3. Configure Android App Links or an approved intent-filter return path.
4. Add Capacitor app-open URL handling in a shared native-aware auth helper.
5. Preserve browser/PWA magic-link behavior.
6. Verify link open from common email clients such as Apple Mail, Gmail, and browser email webviews.
7. Test fresh install, already-installed app, cancelled flow, expired link, and wrong-email recovery.
8. Update Firebase authorized domains / dynamic link / continue URL settings as required by the final flow.

## Release guidance

Native release remains blocked until full provider/device QA passes.

A pre-release internal native test build may show all providers so failures can be observed and fixed before TestFlight/Play internal testing. Do not ship publicly until the provider matrix is updated from “enabled for testing” to “verified” for the intended release scope.


## 2026-07-01 Phase 2 retest note

Phase 2 hardens native startup and Google auth plumbing after local iOS logs showed browser redirect-result resolution running inside the Capacitor shell. The provider matrix is intentionally conservative until the newest ZIP is synced locally and retested on iOS and Android.

Facebook remains testing-only in native sessions. Email magic link remains testing-only in native sessions because direct return-to-app is still not implemented.

## 2026-07-01 Phase 2B iOS auth retest note

The latest iOS retest confirmed the native Google sign-in call reaches the Capacitor Firebase Authentication plugin and returns Google credential data to JavaScript. The provider remains in retest status until the app confirms Firebase JS Auth accepts the returned credential, session restoration survives relaunch, and sign-out/login-again pass on simulator and real devices.

Phase 2B is limited to iOS native Firebase initialization cleanup. It does not promote Facebook or email magic link to release-ready status.


## 2026-07-01 Phase 3 auth status carry-forward

After Phase 2B local testing, iOS simulator and Android emulator Google sign-in/sign-out flows were confirmed by manual native testing. Phase 3 preserves that auth behavior and only changes shared native/mobile shell handling.

Google is functionally verified for simulator/emulator development, but real-device QA is still required before any TestFlight, Play internal testing, or public release claim.
