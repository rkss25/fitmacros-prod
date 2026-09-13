# Phase 2I — native billing / RevenueCat

Status: `source_implementation_complete_runtime_validation_deferred`

Checkpoint: `native_revenuecat_billing_source_complete`

Date: 2026-09-13

## Sequencing authority

The original migration master plan places Phase 2G native charts before Phase 2H and Phase 2I. The user explicitly chose Phase 2H after Phase 2F, then explicitly asked to retry the Phase 2H delivery and proceed directly to **Phase 2I**. That later explicit sequencing decision controls this checkpoint. Phase 2G therefore remains **pending**, not completed, not passed, and not silently removed from the migration plan.

## Accepted input source

- repository: `fitmacros-phase2h-native-camera-scanner-source-2026-09-13.zip`
- SHA-256: `ad3898dfba3ff8c440cbea2d33c361cc1148fcee103e90fa6b9a641ce3a6d4db`
- archive size: `6,387,771 bytes`
- forward runtime: Expo / Universal React Native / React Native Web
- generated CNG `ios/` / `android/`: not repository source

## What Phase 2I now implements

### RevenueCat React Native SDK ownership

Native iOS/Android billing now uses `react-native-purchases` behind `src/platform/billing/revenueCatBilling.native.ts` and `billingService.native.ts`. The old Capacitor RevenueCat runtime is not restored and no native Premium screen opens Paddle/browser checkout.

The native runtime configures RevenueCat with the signed-in Firebase UID as `appUserID`. Account transitions use RevenueCat `logIn`/`logOut` at the authenticated native runtime boundary so the store customer identity follows the same Firebase account identity used by fitmacros data and entitlement documents.

### Locked offering/package/product contract

The accepted native catalog contract is preserved and source-validated:

- offering: `default`
- entitlement: `premium`
- monthly package: `$rc_monthly`
- annual package: `$rc_annual`
- monthly product: `fitmacros_premium_monthly`
- annual product: `fitmacros_premium_annual`

`revenueCatNativeModel.ts` requires the configured offering to contain the expected packages **and** expected underlying product IDs before a plan is considered purchasable. Missing or mismatched catalog configuration therefore fails closed instead of selling an unintended product.

### Development Test Store versus production stores

Development/preview builds may use the existing RevenueCat Test Store public SDK key when configured. Production explicitly disables Test Store fallback and requires the platform-specific iOS or Android public SDK key. The native billing service reports pending/unavailable when required production configuration is missing rather than borrowing development configuration.

RevenueCat public SDK keys and product/package identifiers are client configuration, not webhook/server secrets. Backend webhook authorization remains server-managed.

### Native Premium purchase and restore flow

`PremiumNativeScreen.tsx` now loads the configured native store offering, displays store-returned localized prices, starts the exact monthly/annual RevenueCat package purchase, supports restore purchases, preserves cancellation as a non-error user outcome, and uses existing native success/error haptics.

The UI never writes durable Premium entitlement. After a purchase or restore it refreshes the existing Firestore billing snapshot. RevenueCat `CustomerInfo` is used only for immediate user feedback while the shared backend entitlement remains authoritative.

### Backend entitlement authority preserved

The existing `revenueCatWebhook` Firebase Function remains the durable RevenueCat normalization owner. Its existing authorization secret, event idempotency/retention and Firebase-UID resolution continue to normalize RevenueCat subscription state into:

`users/{uid}/entitlements/premium`

The web/PWA Paddle provider and RevenueCat native provider therefore converge on the same entitlement read/gating contract. Native purchase completion does not grant Premium by directly writing Firestore from UI/client code.

### Android purchase-resume safety through CNG

`plugins/withRevenueCatAndroidLaunchMode.cjs` sets the generated Android `MainActivity` launch mode to `singleTop`. This persistent native configuration lives in Expo/CNG ownership rather than generated `android/` source. It protects store purchase flows that may background/foreground the activity during external payment verification.

## Web/PWA preservation

Web/PWA billing remains Paddle behind `BillingService.web`. The Phase 2I native service has no Paddle checkout/portal path and web files do not import `react-native-purchases`.

The shared billing runtime explicitly represents:

- web billing provider: Paddle;
- native billing provider: RevenueCat;
- durable entitlement provider: Firebase Firestore.

## Dependencies and native binary impact

Accepted `package.json` adds:

- `react-native-purchases` `10.9.1`

The root `package-lock.json` remains intentionally unreconciled under the user's current validation deferral. Later validation must regenerate the lock from the accepted `package.json`; accepted dependencies must not be removed merely to make the older lockfile agree.

Because `react-native-purchases` and Android CNG configuration affect the native binary, a fresh iOS/Android build is required before runtime validation/release. This is not an EAS Update-only change against an older binary.

## Source validation

Dependency-free source gates:

```bash
npm run migration:phase2i:source:validate
npm run migration:phase2a2i:source:validate
```

The Phase 2I source validator requires the real RevenueCat RN provider, Firebase UID identity, exact catalog contract, native purchase/restore UI, backend Firestore entitlement authority, production Test Store fail-closed behavior, web/native billing isolation and CNG Android launch-mode ownership.

Dependency-backed gate retained for the later validation campaign:

```bash
npm run migration:phase2i:validate
npm run migration:phase2a2i:validate
```

## Deferred evidence — not passed

The following remain explicitly open:

- root dependency/lock reconciliation and clean install;
- focused Phase 2I tests and strict TypeScript with installed accepted dependencies;
- Expo Doctor / dependency compatibility;
- clean CNG generation with `react-native-purchases` and the Android launch-mode plugin;
- local iOS/Android compile and launch;
- EAS development builds;
- real App Store Connect / Google Play product configuration and platform public SDK keys;
- real StoreKit / Play Billing sandbox/internal-track purchase flows;
- cancellation, external verification, relaunch and account-switch behavior on real devices;
- restore purchases against real store accounts;
- RevenueCat dashboard customer identity verification using the Firebase UID;
- production RevenueCat webhook authorization/configuration and end-to-end webhook delivery;
- Firestore entitlement propagation latency/recovery after purchase/restore;
- TestFlight / Play internal testing and final production webhook/store configuration.

No runtime/native/store/dashboard evidence above is represented as passed by this source checkpoint.

## Firebase deployment state

Phase 2I itself does not change `functions/index.js`; it reuses the existing RevenueCat webhook implementation. Therefore Phase 2I introduces no *new* Functions source deployment by itself.

However, the already-pending Functions source changes from the accepted corrective/Phase 2H checkpoints still require tested Firebase deployment before the dependent native runtime is treated as production-ready. The RevenueCat production webhook must also be verified against the deployed Function before release.

## Later sequencing note

At this Phase 2I checkpoint, Phase 2G was still pending. The user subsequently returned to Phase 2G and authorized its implementation; see `PHASE-2G-NATIVE-CHARTS.md`. This does not rewrite the historical Phase 2I evidence or its deferred store/runtime gates.

## Stop boundary

Phase 2I ends here. It does not start Phase 2J or later work.

## 2026-09-13 Android scheme compatibility addendum

The post-Phase-2K CNG validation campaign confirmed that Expo's built-in Android custom-scheme writer only injects schemes into a `singleTask` Activity. RevenueCat explicitly requires the purchase-owning Activity to use `standard` or `singleTop` so external payment verification does not cancel the purchase. fitmacros therefore keeps `MainActivity` on `singleTop`.

`plugins/withRevenueCatAndroidLaunchMode.cjs` now owns both sides of that compatibility boundary: it preserves RevenueCat-safe `singleTop` and, when necessary, adds the configured fitmacros custom URI scheme to `MainActivity` using a `VIEW` / `DEFAULT` / `BROWSABLE` intent filter. Existing HTTPS App Links remain separately configured through `android.intentFilters` and are not changed by this plugin.

The isolated CNG validator now verifies the generated manifest contains the expected variant scheme and `singleTop` before the native prebuild gate can pass. Real-device deep-link handling and purchase-resume behavior remain device-level release evidence.
