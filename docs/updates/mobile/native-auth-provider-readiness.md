# fitmacros native auth provider readiness

Updated: 2026-06-30

## Purpose

This document records the current provider-by-provider readiness status for fitmacros browser/PWA, iOS native, and Android native authentication.

It intentionally separates verified behavior from repo-side support so future work does not accidentally treat every browser auth provider as native-ready.

## Current matrix

| Provider | Browser / PWA | iOS native | Android native |
| --- | --- | --- | --- |
| Google | Verified | Verified | Verified |
| Facebook | Browser path exists; external config still needs production validation | Disabled until native setup is complete | Disabled until native setup is complete |
| Email magic link | Browser path exists; deployment validation still required | Disabled until deep-link return flow is implemented/tested | Disabled until app-link return flow is implemented/tested |

## Current native policy

Native app sign-in is intentionally Google-only for now.

The login screen keeps Google enabled in Capacitor native sessions and disables unverified Facebook/email-link actions with app-specific copy. This avoids showing native users actions that look available but have not passed native setup and return-flow testing yet.

Browser/PWA behavior remains unchanged by this native gating: browser Facebook and browser email magic-link actions still use the existing shared Firebase auth functions.

## Verified Google native scope

Google native sign-in is verified for:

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

Do not enable Facebook in native until these are verified:

1. Firebase Authentication Facebook provider is enabled and production-ready.
2. Meta/Facebook app has the iOS bundle ID `app.fitmacros.app` configured.
3. Meta/Facebook app has the Android package name `app.fitmacros.app` configured.
4. Android debug, release, and Play App Signing key hashes are configured where required.
5. iOS `Info.plist` and Android manifest requirements are verified against the final Facebook SDK/provider approach.
6. Capacitor native Facebook provider behavior is implemented in the shared auth layer, not directly in the screen.
7. Returned Facebook credentials are handed into Firebase JS Auth, preserving Firebase JS Auth as the app source of truth.
8. Browser/PWA Facebook popup behavior still passes regression tests.
9. iOS simulator/device and Android emulator/device login/logout flows are tested.

## Email magic-link native follow-up checklist

Do not enable email magic link in native until the return-to-app path is designed and tested:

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

A Google-only native beta can be considered earlier only if product scope explicitly accepts Google-only native sign-in and the UI continues to disable unverified Facebook/email-link actions in native sessions.
