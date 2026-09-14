## 2026-09-14 Phase 2 final source-completion checkpoint

- [x] Phase 2A–2L native product source implementation remains present and protected by the aggregate source validator.
- [x] First-release parity gaps for native Profile avatar/photo, backend-authoritative quota, account lifecycle and native More/settings are implemented.
- [x] Phase 2M now owns repository Maestro smoke flows for signed-out auth entry plus authenticated core-navigation/profile/account/integration surfaces.
- [x] Phase 2M now owns a machine-readable release-evidence ledger and executable gate that cannot pass while required evidence remains pending/blocked/deferred.
- [x] Production RevenueCat and live AdMob source configuration remain fail-closed.
- [x] No speculative background-task, health, widget, Live Activity or watch dependency was introduced for Phase 2L.
- [ ] Clean dependency install, strict TypeScript and dependency-backed unit/integration suites pass on the newest repository.
- [ ] Fresh CNG + current iOS/Android compile/install/launch pass after the latest native dependency set.
- [ ] Maestro authenticated/signed-out suites and scripted simulator/device core flows pass.
- [ ] Real-device accessibility/performance/permission/network-loss lifecycle QA passes.
- [ ] Auth/link, RevenueCat/store, notifications/observability, AdMob/privacy and EAS/signing provider evidence passes.
- [ ] Current Functions/rules suites pass and any required Firebase deployment is explicitly authorized and post-deploy verified.
- [ ] TestFlight and Play internal testing pass.
- [ ] The Phase 2M release-evidence ledger is fully PASS and production submission is explicitly approved.

**Source implementation is complete; Phase 2M and overall Phase 2 remain open until the release evidence above passes.**

## 2026-09-14 Phase 2M source-preparation checkpoint

- [x] Phase 2A–2L + first-release native parity source chain has an aggregate source-preparation guard.
- [x] Normal native public and not-found flows no longer expose migration-phase placeholder copy.
- [x] Production RevenueCat source policy fails closed without platform public SDK keys and does not use Test Store fallback.
- [x] Live AdMob source policy fails closed unless live mode + platform App ID + placement unit ID are present.
- [x] Native privacy source map includes native profile-photo picker/camera access.
- [ ] Install dependencies and replay strict TypeScript + focused app tests in the current accepted repository.
- [ ] Run clean CNG + current iOS/Android compile/launch after the new image-picker native dependency.
- [ ] Complete simulator + current/representative real-device product-flow QA.
- [ ] Complete VoiceOver/TalkBack, dynamic type, reduced motion and touch-target QA.
- [ ] Verify EAS credentials/builds, signing, Universal/App Links and provider configuration.
- [ ] Verify RevenueCat real products, purchase/restore and webhook propagation.
- [ ] Verify Expo Notifications/APNs/FCM, Analytics/Crashlytics consent delivery, and AdMob/UMP/ATT/privacy behavior.
- [ ] Replay the full Functions suite and perform any Firebase deployment only after explicit authorization.
- [ ] Complete TestFlight and Play internal testing.
- [ ] Explicitly close Phase 2M and approve production store submission.

**Phase 2M remains open.**

## 2026-09-14 Increment 2 source-completion checkpoint

- [x] Native Profile exposes avatar/photo choose/take/preset/remove source behavior through the shared profile contract.
- [x] Native profile-photo quota remains server-authoritative; no `localStorage` quota cache is copied into native.
- [x] Native account lifecycle exposes deletion status, grace/immediate deletion and restore through existing Functions.
- [x] Normal native protected bootstrap is gated while an account deletion grace period awaits restore/sign-out.
- [x] Native More/settings exposes existing account/support/legal/app destinations without inventing `/more` or exposing PWA install.
- [x] Brain memory/session warmup/Admin pending seams have a documented consumer-level disposition rather than blind implementation.
- [ ] Install accepted dependencies and replay Increment 2 focused app tests + strict TypeScript.
- [ ] Run clean CNG and current iOS/Android development compile/launch with `expo-image-picker` linked and permissions generated.
- [ ] Verify photo-library/camera permission denied/allowed/cancel/save/remove/preset flows on iOS and Android.
- [ ] Verify deletion grace/immediate/restore/relaunch/sign-out behavior against deployed Functions on devices.
- [ ] Replay full Functions suite, then deploy affected Functions only after explicit user authorization.
- [ ] Run VoiceOver/TalkBack, dynamic text and touch-target QA for Profile/More/delete/restore surfaces.

**Phase 2M remains open.** This source checkpoint is not native release acceptance.

# fitmacros Phase 2 native release checklist

## 2026-09-13 full implementation audit checkpoint

Phase 2A through Phase 2K are source-implemented and have been audited as one accumulated checkpoint. The full implementation audit rates the current source state **8.8/10** and `npm run migration:phase2a2k:source:validate` passes. This does **not** close the unchecked release evidence below: the root dependency lock is intentionally stale, current CNG/native/EAS/device proof is missing, provider/signing/link/store/privacy configuration remains open, and the accumulated Firebase Functions changes are not deployed.

**Release stop boundary:** run `POST-PHASE2K-VALIDATION-PLAN-2026-09-13.md` before Phase 2L or any release-readiness claim. See `FULL-IMPLEMENTATION-AUDIT-2026-09-13.md`.

## 2026-09-13 Phase 2K — native AdMob source implementation complete

Phase 2K is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_admob_source_complete`. Native iOS/Android now use AdMob through the shared ads policy; Web/PWA remains AdSense-owned. Real native placements are integrated into Today, History, Insights, Quick Log and Meals and remain suppressed until Marketing/Personalization consent is enabled and the Premium ad-free gate resolves false. Google UMP runs before provider initialization; iOS ATT is contextual rather than requested at startup. Live inventory fails closed unless explicit live App IDs/unit IDs are configured; otherwise Google test IDs are used.

Phase 2K itself changes no Firebase backend resource. The Phase 2J Functions deployment remains pending. Root lock/dependency reconciliation, native builds/device UMP/ATT/ad QA and store privacy verification remain deferred. See `PHASE-2K-NATIVE-ADMOB.md` and `evidence/phase2k/native-admob.json`.


## 2026-09-13 Phase 2J — native analytics, crashes, notifications and consent source implementation complete

Phase 2J is implemented at source/code level with status `source_implementation_complete_runtime_validation_deferred` and checkpoint `native_observability_notifications_consent_source_complete`. Shared analytics events feed RNFirebase Analytics under the existing consent runtime; Crashlytics owns native diagnostics without becoming a second analytics stream. Native consent uses AsyncStorage plus the existing Firestore preference contract. Expo Notifications implements contextual opt-in local reminders and authenticated transactional account alerts with server-owned token storage/cleanup. No startup permission prompt is introduced.

The Functions source now owns native notification preferences, token registration/unregistration, Expo push delivery and account-deletion token cleanup, so a later tested Firebase Functions deployment is required. Root dependency/lock reconciliation, native builds/device delivery proof and store privacy disclosure verification remain deferred. See `PHASE-2J-NATIVE-OBSERVABILITY-NOTIFICATIONS-CONSENT.md` and `evidence/phase2j/native-observability-notifications-consent.json`.


Historical note: Phase 2G was once the latest checkpoint after the user returned to the phase that had been skipped while Phase 2H/2I were implemented. Phase 2J and Phase 2K were subsequently implemented. The audit block above is now the authoritative current checkpoint. This checklist remains the cumulative iOS/Android release gate: unchecked device/native items are still required before release and are not converted to passes by source implementation.

## Native feature-integration corrective checkpoint

The Phase 2A–2E corrective source pass now binds real native Onboarding/Profile/Today/History/Quick Log/Meals/Insights/Projection and utility routes to shared fitmacros product owners. Phase 2D composer/form/date primitives and Phase 2E virtualized list owners have real product consumers. Core native Firebase repositories are active. This is source implementation evidence only; the following runtime checks remain required before release.

- [x] core native routes no longer use migration placeholder screens.
- [x] Today/History/Quick Log/Meals use the shared native virtualized list/composer infrastructure with real stores/server contracts.
- [x] Onboarding/Profile use native form/date-time primitives with shared profile/target/domain contracts.
- [x] native account changes clear user-scoped cached product state before hydration.
- [x] authenticated native Function transport exists without restoring browser/WebView assumptions.
- [ ] reconciled dependencies + strict TypeScript + focused Phase 2 tests pass.
- [ ] updated Functions/rules test suite passes with installed dependencies.
- [ ] required Firebase backend source is deployed and verified before dependent native runtime testing.
- [ ] real iOS/Android feature CRUD, keyboard/composer/list, auth/account-switch and accessibility QA passes.

## Identity/build configuration

- [x] iOS production bundle identifier is configured as `app.fitmacros.app`.
- [x] Android production application ID is configured as `app.fitmacros.app`.
- [x] development / preview / production variants are intentional and use distinct install identities/schemes.
- [x] EAS build profiles use remote credential ownership; repository signing-secret patterns are excluded.
- [ ] actual EAS/Apple/Android credential state is verified in the user's platform accounts.
- [ ] post-correction `npm run migration:phase2a:validate` and deterministic `native:doctor` checks are clean before EAS linkage.
- [x] development clean CNG generation succeeded in the 2026-09-11 StackBlitz validation after the Phase 2A config change; rerun remains required after the Expo patch alignment.
- [ ] local iOS and Android development builds succeed, or platform-specific external blockers are recorded.
- [ ] EAS development builds succeed on iOS and Android.
- [x] `runtimeVersion` uses `appVersion` and development/preview/production channels are defined before EAS Update activation.
- [x] production build-number auto-increment uses EAS remote version ownership.
- [ ] the first iOS and Android development builds launch successfully and close the deferred Phase 1 native-viability evidence row.

## Authentication and links

Phase 2B source implementation is complete as of 2026-09-12. The unchecked items below intentionally remain release/device evidence gates: source implementation alone does not prove provider-console setup, signing associations, native build/launch, or real-device lifecycle behavior.

- [ ] existing Firebase UIDs/accounts preserved.
- [ ] native Google sign-in passes.
- [ ] Sign in with Apple added if required by store/provider policy.
- [ ] email magic-link return-to-app behavior passes.
- [ ] iOS universal links pass.
- [ ] Android App Links pass.
- [ ] login cancel/failure/logout/relaunch/reinstall/token refresh edge cases pass.

## Native shell/navigation

Phase 2C source audit: Expo Router Stack-over-Tabs, primary-tab state-retention policy, native safe-area/status-bar ownership and protected auth/deep-link return intent are implemented. Runtime/device proof remains intentionally deferred.

- [ ] Expo Router native Stack/Tabs are stable.
- [ ] tab state/scroll preservation is intentional.
- [ ] iOS interactive back behavior passes.
- [ ] Android back/predictive-back behavior passes where supported.
- [ ] safe areas/status/navigation bars are correct.
- [ ] resume/deep-link route restoration avoids duplicate startup loaders.

## Forms/keyboard/composers

Phase 2D source audit plus the corrective integration: the native Gesture Handler/Keyboard Controller root, `Input` intent/autofill mapping, keyboard-aware form/composer scrolling, handle-only Reanimated sheet dismissal and Expo UI date/time field are implemented. Native login, Onboarding/Profile and History/Quick Log/Meals now provide real product consumers of these shared seams. Source implementation is recorded separately from device/runtime acceptance.

- [x] source architecture defines native keyboard types/return-key/autofill/accessibility defaults behind the shared `Input` contract.
- [x] source architecture provides a Keyboard Controller-aware form/composer scroll owner for focused lower fields.
- [x] source architecture keeps shared form contracts platform-neutral and presentation platform-specific.
- [x] source architecture gives sheets/composers safe-area ownership, bounded height and one internal vertical scroll owner.
- [x] source architecture defines drag-vs-scroll arbitration: only the dedicated handle owns sheet pan dismissal.
- [x] source architecture provides native Expo UI date/time controls behind a shared field contract.
- [ ] real iOS/Android focused-field visibility passes with the software keyboard.
- [ ] no double resize/dead scroll zone on real iOS/Android keyboard paths.
- [ ] real iOS interactive keyboard dismissal and Android IME resize behavior pass.
- [ ] hardware keyboard and rotation cases pass while forms/composers are active.
- [ ] real-device sheet drag dismissal and long-content scrolling do not fight.
- [ ] VoiceOver/TalkBack can operate fields, date/time picker and non-gesture composer dismissal.

## Lists/performance

Phase 2E source audit plus the corrective integration: Today/Quick Log use real native virtualized log/screen owners, Meals uses the shared screen owner, and History uses one real-data SectionList with native sticky section headers. Conservative workload profiles are centralized; FlashList remains intentionally absent pending measured need. Runtime performance acceptance is still open.

- [x] source architecture provides one primary virtualized vertical owner for current protected native feature surfaces.
- [x] source architecture provides FlatList-owned log rows and SectionList-owned grouped History.
- [x] source architecture rejects nested independently scrolling History day-entry lists.
- [x] source architecture uses native sticky section headers for grouped History.
- [x] source architecture centralizes bounded render profiles and keeps fixed-row layout optimization opt-in only.
- [x] FlashList is not adopted without real profiling evidence.
- [ ] Today and History remain responsive at realistic data volume on real native builds.
- [ ] tab switching preserves representative list scroll positions on device.
- [ ] recent-iPhone frame-time/memory profiling passes.
- [ ] representative lower/mid-Android frame-time/memory profiling passes.
- [ ] list accessibility/sticky-header behavior passes with VoiceOver/TalkBack.
- [ ] navigation/tap feedback begins promptly.
- [ ] animation is 60-fps-class on representative devices where expected.
- [ ] cold/warm startup is profiled without fake loader masking.

## Native animation/touch/haptics

Phase 2F source audit: native shared controls use Reanimated press feedback, Expo Haptics is active behind the native service adapter, real product selection/success flows consume semantic haptics, composer motion is interruption/cancellation-safe, and reduced motion follows the system preference. Runtime/device proof remains intentionally deferred.

- [x] native shared Pressable/Button architecture uses Reanimated transform/opacity rather than per-frame React state.
- [x] native haptics are isolated behind the platform service and web remains no-op.
- [x] selection haptics are used for native tabs/select/date-time changes.
- [x] success haptics fire after successful representative Today/History/Quick Log/Meals/Profile/Onboarding/Feedback operations.
- [x] native composer enter/exit and drag dismissal are UI-thread-oriented and interrupted/cancelled gestures settle safely.
- [x] source architecture follows the system reduced-motion preference.
- [ ] dependency/lock reconciliation includes `expo-haptics` and strict Phase 2F validation passes.
- [ ] fresh iOS/Android development binaries include the Phase 2F native dependency.
- [ ] real-device press feedback begins promptly and remains 60-fps-class where expected.
- [ ] haptics are appropriate/not excessive on representative iPhone and Android devices.
- [ ] interrupted/cancelled composer gestures always settle to a readable state on device.
- [ ] OS reduced-motion mode suppresses/reduces native transform/opacity motion as intended.
- [ ] VoiceOver/TalkBack interaction remains correct with motion/haptic feedback enabled or unavailable.

## Charts

Phase 2G source audit: `react-native-svg` is selected behind a shared chart presentation contract; Today/Insights/Projection consume real native SVG charts, Recharts remains web-only, and no WebView owns core charts. Runtime/device performance and accessibility acceptance remains open.

- [x] source implementation selects a maintainable Expo-compatible `react-native-svg` renderer behind a replaceable shared contract.
- [x] source implementation consumes the same Brain/view-model payloads and shared scale/presentation metadata as web rather than duplicating chart calculations.
- [x] source implementation provides native target/reference lines, tap/pan scrubbing, tooltips/readouts, dark/light theme roles and reduced-motion-aware motion.
- [x] source implementation provides chart accessibility summaries, adjustable point actions and Today progressbar semantics.
- [x] no WebView/Recharts path is used for core native charts.
- [ ] root lock/dependency reconciliation includes `react-native-svg` and strict Phase 2G validation passes.
- [ ] clean CNG + fresh iOS/Android development binaries include the native SVG dependency.
- [ ] long-range Insights and Projection frame-time/memory pass on a recent iPhone and representative lower/mid Android.
- [ ] touch scrub coexists correctly with native vertical list scrolling on real devices.
- [ ] dark/light, rotation/dynamic layout and system reduced-motion behavior pass.
- [ ] VoiceOver/TalkBack adjustable point navigation and progress-ring semantics pass.

## Camera/scanner

Phase 2H source audit: real native Barcode Scan and Meal Scan use Expo Camera, contextual permission/lifecycle handling, shared provider/result contracts and the existing backend-owned quota/storage rules. Quick Log/Meals consume the native scanner results through editable product forms. Phase 2G has since been resumed and implemented independently. Runtime/device/backend-deployment proof remains open.

- [x] native camera source uses Expo Camera rather than browser media/ZXing/WebView.
- [x] native Barcode Scan source includes duplicate suppression, manual fallback, cancellation guards and torch control.
- [x] native Meal Scan source includes photo capture, preparation, retake, camera-facing/torch/zoom controls and cancellation guards.
- [x] first-run permission, denied retry, permanent-denial Settings recovery and app foreground permission refresh are represented in source.
- [x] provider/result mapping and backend quota semantics remain shared/server-owned.
- [x] native scanned meal photos resolve through the shared food-image schema/backend storage contract at save time.
- [ ] root lock/dependency reconciliation includes `expo-camera` and `expo-image-manipulator` and strict Phase 2H validation passes.
- [ ] clean CNG + fresh iOS/Android development binaries contain the camera dependency/config.
- [ ] native camera/barcode permission flow passes on real iOS and Android devices.
- [ ] denied/permanently-denied Settings return, camera unavailable, background/foreground and rotation cases pass.
- [ ] torch/front-back/zoom behavior is verified on representative supported hardware.
- [ ] duplicate scan suppression/cancel behavior passes against continuous real package scanning.
- [ ] meal-photo capture/compression/estimate/upload/save lifecycle passes with deployed backend Functions.
- [ ] backend provider/quota/save semantics match web under real native requests.
- [ ] VoiceOver/TalkBack can operate scan actions, fallbacks and result review.

## RevenueCat/store billing

- [x] RevenueCat React Native SDK replaces Capacitor billing plugin in active native architecture.
- [x] source contract uses entitlement `premium`.
- [x] source contract uses offering `default`.
- [x] source contract uses `$rc_monthly` / `$rc_annual` package mapping.
- [ ] real App Store / Play products are configured.
- [x] Firebase UID is used as RevenueCat app user ID.
- [x] backend webhook normalization and Firestore entitlement ownership are implemented in source; live propagation remains a release-evidence item.
- [ ] purchase/restore/sandbox/internal-track cases pass.

## Analytics/crashes/notifications/consent

- [x] shared analytics schema maps to native provider under consent in source.
- [x] native source architecture prevents duplicate analytics-provider ownership.
- [x] native crash reporting is configured in source with privacy/release rules.
- [x] notification purpose/preferences/permission timing/back-end send path are implemented in source.
- [x] notification tokens are cleaned up on sign-out/account deletion in source.
- [ ] App Store privacy and Play Data Safety disclosures match actual SDK behavior.

## Native ads

- [x] AdMob source implementation is accepted under the current ads program.
- [ ] platform-specific ad unit IDs are correct.
- [x] Premium and consent suppression happens before native ad requests in source.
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

## Phase 2I RevenueCat native billing release gate — 2026-09-13 source checkpoint

Source ownership is implemented, but none of the external/store gates below are considered passed merely from source audit.

- [x] Native billing provider is `react-native-purchases`; Capacitor RevenueCat is not forward runtime ownership.
- [x] Signed-in Firebase UID is the RevenueCat App User ID.
- [x] Source contract preserves offering `default`, entitlement `premium`, packages `$rc_monthly` / `$rc_annual`, and products `fitmacros_premium_monthly` / `fitmacros_premium_annual`.
- [x] Native Premium screen supports purchase and restore without opening Paddle/browser checkout.
- [x] Client purchase success does not directly grant durable Firestore entitlement.
- [x] Existing RevenueCat webhook remains the durable normalization owner.
- [x] Production source policy blocks Test Store fallback and requires platform-specific public SDK keys.
- [x] Android `singleTop` purchase-resume configuration is represented through Expo CNG, not generated native source.
- [ ] Regenerate/install the accepted root dependency lock and pass strict Phase 2I dependency validation.
- [ ] Verify clean iOS/Android CNG generation and native compile/launch with RevenueCat SDK linked.
- [ ] Configure/verify real App Store Connect and Google Play monthly/annual products and RevenueCat platform SDK keys.
- [ ] Verify the `default` offering maps to the exact production products/packages in the RevenueCat dashboard.
- [ ] Exercise purchase cancellation, success, external verification/background-return and account-switch behavior on real devices.
- [ ] Exercise Restore Purchases against real sandbox/internal-track store accounts.
- [ ] Verify RevenueCat customer identity is the Firebase UID in the dashboard.
- [ ] Verify production webhook authorization/delivery and Firestore `users/{uid}/entitlements/premium` propagation.
- [ ] Verify purchase/restore entitlement recovery across relaunch/reinstall and cross-platform sign-in.
- [ ] Complete TestFlight / Play internal-track billing QA before production submission.
