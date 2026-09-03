# fitmacros Phase 2 native release checklist

This checklist is not authorization to begin Phase 2. It defines the eventual iOS/Android release gate for the same universal Expo/React Native repository created in Phase 1.

## Identity/build configuration

- [ ] iOS bundle identifier confirmed.
- [ ] Android application ID confirmed.
- [ ] dev/preview/production variants are intentional.
- [ ] EAS credentials/signing configuration is complete without committing secrets.
- [ ] clean CNG generation succeeds.
- [ ] local iOS and Android development builds succeed.
- [ ] EAS build profiles succeed.
- [ ] runtimeVersion/update-channel policy is defined before production EAS Update use.

## Authentication and links

- [ ] existing Firebase UIDs/accounts preserved.
- [ ] native Google sign-in passes.
- [ ] Sign in with Apple added if required by store/provider policy.
- [ ] email magic-link return-to-app behavior passes.
- [ ] iOS universal links pass.
- [ ] Android App Links pass.
- [ ] login cancel/failure/logout/relaunch/reinstall/token refresh edge cases pass.

## Native shell/navigation

- [ ] Expo Router native Stack/Tabs are stable.
- [ ] tab state/scroll preservation is intentional.
- [ ] iOS interactive back behavior passes.
- [ ] Android back/predictive-back behavior passes where supported.
- [ ] safe areas/status/navigation bars are correct.
- [ ] resume/deep-link route restoration avoids duplicate startup loaders.

## Forms/keyboard/composers

- [ ] native keyboard types/return keys/autofill/accessibility are correct.
- [ ] focused fields remain visible.
- [ ] no double resize/dead scroll zone.
- [ ] sheets/composers handle safe areas and internal scrolling.
- [ ] drag-vs-scroll arbitration passes.
- [ ] hardware keyboard/rotation/Android resize cases pass.
- [ ] native date/picker behavior is platform-appropriate.

## Lists/performance

- [ ] Today and History remain responsive at realistic data volume.
- [ ] list virtualization is appropriate.
- [ ] navigation/tap feedback begins promptly.
- [ ] animation is 60-fps-class on representative devices where expected.
- [ ] cold/warm startup is profiled without fake loader masking.

## Charts

- [ ] native chart spike selected a maintainable Expo-compatible renderer.
- [ ] numerical output matches shared view models/web.
- [ ] target lines/tooltips/scrubbing/dark-light behavior pass.
- [ ] chart accessibility summaries pass.
- [ ] no WebView is used for core charts.

## Camera/scanner

- [ ] native camera/barcode permission flow passes.
- [ ] denied/unavailable/background/foreground/rotation cases pass.
- [ ] duplicate scan suppression/cancel behavior passes.
- [ ] backend provider/quota/save semantics match web.

## RevenueCat/store billing

- [ ] RevenueCat React Native SDK replaces Capacitor billing plugin in active native architecture.
- [ ] entitlement `premium` confirmed.
- [ ] offering `default` confirmed.
- [ ] `$rc_monthly` / `$rc_annual` package mapping confirmed.
- [ ] real App Store / Play products are configured.
- [ ] Firebase UID is used as RevenueCat app user ID where approved.
- [ ] backend webhook normalization and Firestore entitlement ownership pass.
- [ ] purchase/restore/sandbox/internal-track cases pass.

## Analytics/crashes/notifications/consent

- [ ] shared analytics schema maps to native provider under consent.
- [ ] no duplicate analytics provider delivery.
- [ ] native crash/ANR reporting is configured with privacy/release rules.
- [ ] notification purpose/preferences/permission timing/back-end send path are approved.
- [ ] tokens are cleaned up on sign-out/account deletion when required.
- [ ] App Store privacy and Play Data Safety disclosures match actual SDK behavior.

## Native ads

- [ ] AdMob is explicitly approved under current ads program before implementation/use.
- [ ] platform-specific ad unit IDs are correct.
- [ ] Premium and consent suppression happens before requests.
- [ ] ATT/IDFA/Google consent/test-device/store privacy requirements pass.

## Accessibility/device QA

- [ ] VoiceOver core flows pass.
- [ ] TalkBack core flows pass.
- [ ] dynamic text/font scaling passes.
- [ ] reduced-motion behavior passes.
- [ ] touch targets/focus/labels pass.
- [ ] at least one current iPhone passes scripted QA.
- [ ] at least one representative lower/mid Android passes scripted QA.
- [ ] at least one current Android passes scripted QA.

## Distribution

- [ ] TestFlight pass completed.
- [ ] Play internal testing pass completed.
- [ ] Firebase fingerprints/native config verified for production signing.
- [ ] store metadata/screenshots/privacy/review account requirements complete.
- [ ] production environment/error monitoring verified.
- [ ] explicit user approval for store production submission obtained.
