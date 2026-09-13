# Native Phase 3 pre-release completion

Updated: 2026-07-13

## Verified status

Phase 3 pre-release native hardening is implemented repo-side for iOS and Android. This pass builds on the existing Capacitor auth, shell, Firebase compatibility, keyboard, and RevenueCat Test Store work instead of replacing it.

Implemented in this pass:

- branded fitmacros iOS and Android app icons and splash assets replace the default Capacitor artwork
- iOS associated-domain entitlements for `fitmacros.app` and `www.fitmacros.app`
- Android verified app-link intent filters for production `/login` links
- a `fitmacros://login` fallback URL scheme on both platforms
- shared `@capacitor/app` URL handling through `src/lib/native/nativeAppUrlBridge.js`
- native email-link completion routed through `authStore`, preserving Firebase JS Auth as the source of truth
- Android `singleTop` launch mode for purchase-return and deep-link compatibility
- Android backup disabled and cleartext traffic blocked
- `npm run native:release:validate` added after the existing native phase validators

## Architecture ownership

- Native URL trust and plugin access: `src/lib/native/nativeAppUrlBridge.js`
- React lifecycle wiring: `src/lib/hooks/useNativeAuthDeepLinks.js`
- Firebase email-link completion and user-facing state: `src/stores/authStore.js`
- iOS URL schemes and privacy permission descriptions: `ios/App/App/Info.plist`
- iOS associated domains: `ios/App/App/App.entitlements`
- Android app links and launch behavior: `android/app/src/main/AndroidManifest.xml`

The bridge only accepts production HTTPS login links for `fitmacros.app` / `www.fitmacros.app`, plus the explicit `fitmacros://login` fallback. Untrusted hosts and unrelated routes are rejected before reaching auth logic.

## External release setup still required

Repo-side support does not replace store-console and signing work. Before claiming TestFlight, App Store, Play internal testing, or public release readiness:

1. Publish `/.well-known/apple-app-site-association` with the real Apple Team ID and bundle identifier.
2. Publish `/.well-known/assetlinks.json` with the release/Play App Signing SHA-256 certificate fingerprints.
3. Configure the iOS Associated Domains capability in the active Apple provisioning profile.
4. Configure real App Store and Google Play products in RevenueCat; the repo remains aligned to Test Store until those external products exist.
5. Verify RevenueCat webhook authorization and sandbox lifecycle events against deployed Firebase Functions.
6. Complete real-device Google login, email-link return, camera/scanner, keyboard, safe-area, purchase, restore, refund/grace-period, background/resume, and offline QA.
7. Complete store listing metadata, screenshots, privacy disclosures, signing, review notes, and age/content ratings.

Facebook remains testing-only in native sessions. It is not promoted to release-ready by this phase.

## 2026-09-13 Universal React Native Phase 2J–2K source checkpoint

Native analytics/Crashlytics/notifications/consent (Phase 2J) and native AdMob (Phase 2K) are implemented at source level under the user-authorized validation deferral. This is not runtime/release evidence. Phase 2J changes Firebase Functions and therefore requires a tested backend deployment before native notification registration/delivery can be relied upon. Both phases add native dependencies and require root lock reconciliation plus fresh CNG/native builds. Real-device notification delivery, consent behavior, UMP/ATT, AdMob test/live configuration, accessibility and App Store/Play privacy disclosures remain open release gates.
