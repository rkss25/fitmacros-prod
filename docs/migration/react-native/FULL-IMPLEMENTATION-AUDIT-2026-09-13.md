# fitmacros Universal React Native migration — full implementation audit

Audit date: 2026-09-13  
Audited source baseline: `fitmacros-phase2k-native-admob-source-2026-09-13.zip`  
Baseline SHA-256: `7f5b22c5eb4808e4cd0e8c9e1a7c5bd2d9f4e55a9ee53d49ccbeb5f85ab2a25d`  
Baseline size: `6,477,069 bytes`  
Workflow: `Workflow 1 — Online Repo`  
Audit mode: source/code architecture + dependency-state audit; no dependency installation, CNG/native build, EAS build, device QA, provider-console mutation, Firebase deployment, or store submission was performed.

## Executive verdict

The migration has made **substantial, architecture-correct progress through Phase 2K**. The forward application is genuinely Expo + React Native + React Native Web; Vite/Capacitor are not active application/runtime owners, generated native roots are not repository source, core native product routes are backed by real React Native feature screens, and the Phase 2C–2K native capabilities are integrated through platform-specific adapters rather than WebViews or browser emulation.

**Overall implementation rating: 8.8 / 10.**

This is a rating of the current implementation state, not a formal release approval. The source architecture is stronger than the runtime evidence. The principal reason the score is not 10/10 is that the project deliberately advanced through many native phases before reconciling dependencies and proving the accumulated native runtime on iOS/Android. The root lockfile is now materially stale relative to `package.json`, native builds and real-device behavior have not been re-proven against the Phase 2B–2K dependency set, several external provider/deployment gates remain open, and Phase 2L/2M have not been executed.

### Rating breakdown

| Area | Rating | Audit conclusion |
| --- | ---: | --- |
| Universal architecture / migration fidelity | 9.6 / 10 | Expo Router, CNG, RNW, native adapters and platform boundaries match the controlling architecture well. |
| React Native maximization on iOS/Android | 9.2 / 10 | Core protected product surfaces now use real RN screens, native navigation, native forms/lists/gestures/charts/camera/billing/notifications/ads. |
| Shared business/domain/data ownership | 9.4 / 10 | Brain/domain/stores remain shared; provider mechanics stay in adapters; no evidence of duplicated native formulas. |
| Feature integration through Phase 2K | 8.9 / 10 | Major product flows are integrated, but several secondary native repository capabilities remain pending and require release-parity review. |
| Source/static validation quality | 9.3 / 10 | Accumulated Phase 2A–2K source gate passes and phase-specific validators are extensive. |
| Documentation/state accuracy before this audit | 8.0 / 10 | Phase ledgers are strong, but several top-level current-state statements still pointed at Phase 2G and needed reconciliation. |
| Dependency/build/runtime evidence | 4.5 / 10 | The major current weakness: 21 runtime dependencies are declared in `package.json` but absent from the old root lockfile, and no current native build/device proof exists for the accumulated set. |
| Store/provider/release readiness | 5.0 / 10 | Signing, links, real store products, native provider consoles, UMP/ATT, push, privacy disclosures, TestFlight/Play and production verification remain open. |

## Controlling migration interpretation

The original Universal React Native Migration Master Plan remains controlling. The implemented sequence now covers Phase 2A through Phase 2K at source level. The user explicitly accepted intermediate source checkpoints for migration sequencing while deferring formal dependency/native/device/external evidence. That sequencing acceptance must not be rewritten as formal phase closure.

The next master-plan implementation phase after the completed source work is Phase 2L, followed by the Phase 2M release gate. **This audit recommends not beginning Phase 2L yet.** The next session should first reconcile dependencies and execute the accumulated validation campaign because the project has now reached the substantial-progress checkpoint the user requested.

## Source identity and repository integrity

Verified against the delivered Phase 2K archive:

- SHA-256: `7f5b22c5eb4808e4cd0e8c9e1a7c5bd2d9f4e55a9ee53d49ccbeb5f85ab2a25d`
- Size: `6,477,069 bytes`
- ZIP integrity: no compressed-data errors
- Historical `.git` metadata: absent by design
- Root generated `ios/`: absent
- Root generated `android/`: absent
- `src/legacy-app`: absent
- Vite config/bootstrap: absent
- Capacitor runtime dependencies/config: absent
- `package.json` main entry: `expo-router/entry`
- Web bundler: Metro through Expo
- Web output: static Expo export

The source contains approximately 79 native-specific TS/TSX/JS/JSX files / ~7,813 lines under `.native.*` or `native/` ownership. This count is informational only; it is not used as a quality metric.

## Phase-by-phase implementation audit

### Phase 2A — native identity, build variants and signing

**Source implementation score: 8.4 / 10**  
**Status:** source/config implementation present; formal native/EAS evidence open.

Verified source:

- production identifier remains `app.fitmacros.app` on iOS and Android;
- development and preview use separate install identities/schemes;
- `eas.json` defines development, preview and production profiles;
- runtime version policy is `appVersion`;
- CNG remains authoritative and generated native roots are excluded from source;
- signing credentials are configured for remote ownership rather than committed secrets.

Open proof:

- root dependency/lock reconciliation after all later native dependencies;
- Expo Doctor/dependency compatibility on the reconciled tree;
- clean CNG generation against the final dependency set;
- local iOS and Android compile/launch;
- EAS development builds;
- real EAS project linkage and Apple/Android signing credential verification.

### Phase 2B — native authentication and links

**Source implementation score: 8.7 / 10**  
**Status:** native provider/link source complete; external/provider/deployment/device evidence open.

Verified source:

- React Native Firebase Auth ownership;
- native Google credential exchange;
- Sign in with Apple adapter;
- Firebase UID remains identity authority;
- RNFirebase profile bootstrap for startup routing;
- AsyncStorage-backed pending magic-link state;
- Expo Router/linking ownership;
- iOS associated domains and Android App Link intent filters in Expo config;
- signing-derived association-file generator rejects placeholder identities;
- preview/production do not silently reuse development Firebase config.

Open proof:

- Android real signing SHA-1/OAuth registration and refreshed config;
- Apple Developer/Firebase provider verification;
- preview/production native Firebase registrations;
- real AASA and `assetlinks.json` deployment using signing-derived values;
- updated magic-link Function deployment;
- real-device provider/login/logout/relaunch/reinstall/token-refresh/link QA.

### Phase 2C — native shell, navigation and state preservation

**Source implementation score: 9.3 / 10**  
**Status:** architecture and real route ownership implemented; device behavior unproven.

Verified source:

- Expo Router native Stack-over-Tabs architecture;
- primary tabs for Today, History, Quick Log, Insights and Meals;
- secondary protected stack screens;
- tab `freezeOnBlur`, history back behavior and no React-state `activeTab` bridge;
- safe-area and status-bar integration;
- protected auth return-intent preservation;
- ordinary deep links remain Expo Router-owned.

Open proof:

- real scroll/tab preservation;
- iOS interactive back;
- Android system/predictive back;
- system chrome/safe-area visual QA;
- resume/deep-link restoration without loader duplication on devices.

### Phase 2D — keyboard, forms, sheets and composers

**Source implementation score: 9.2 / 10**  
**Status:** native infrastructure and product integration present; runtime keyboard/sheet evidence open.

Verified source:

- `GestureHandlerRootView` / Keyboard Controller root ownership;
- native `TextInput` intent/autofill/return-key abstraction;
- keyboard-aware form scrolling;
- native composer shell/content split;
- Gesture Handler + Reanimated sheet behavior;
- safe-area/bounded-height/internal-scroll ownership;
- explicit handle-only drag-vs-scroll arbitration;
- native date/time controls behind a shared field contract;
- real product consumers in Onboarding/Profile/History/Quick Log/Meals.

Open proof:

- software keyboard focus visibility;
- Android resize behavior;
- iOS interactive keyboard behavior;
- hardware keyboard/rotation;
- long composer and lower-field focus;
- VoiceOver/TalkBack operation.

### Phase 2E — lists, scrolling and performance

**Source implementation score: 8.9 / 10**  
**Status:** correct RN list ownership integrated; performance evidence open.

Verified source:

- `FlatList`/`SectionList` native virtualization;
- real Today/log list consumption;
- real grouped History `SectionList` consumption;
- no nested independently scrolling History day-entry lists;
- native sticky section headers;
- conservative centralized performance profiles;
- FlashList deliberately not adopted without measurement.

Open proof:

- high-volume responsiveness;
- scroll-position preservation on devices;
- recent iPhone and lower/mid Android frame-time and memory profiling;
- accessibility/sticky-header QA;
- whether profiling justifies FlashList later.

### Phase 2A–2E native feature-integration corrective pass

**Source implementation score: 9.1 / 10**  
**Status:** major earlier placeholder gap corrected.

Verified source:

- core protected native routes no longer use `AuthenticatedFeatureRouteScreen` placeholders;
- real native implementations exist for Onboarding, Profile, Today, History, Quick Log, Meals, Insights, Projection, Premium, Notifications, Feedback and Install App;
- active native Firebase repositories now cover core profile/onboarding/daily logs/history/targets/templates/billing/weights/program phases/auto-log/submissions/scanner/welcome paths;
- authenticated native HTTPS Function transport exists without browser/WebView assumptions;
- native user-scoped stores reset across account transitions.

Remaining implementation-parity review:

`firebaseDataService.native.ts` still intentionally spreads pending fallbacks for secondary capabilities that are not part of the currently activated core repository set. These include Brain memory, profile images, session warmup, usage quota, admin claims, account lifecycle and admin API. Admin/Wiki being web-focused is allowed by the master plan, but **profile image/account lifecycle/session/Brain-memory needs must be explicitly reviewed before Phase 2M** so release parity is not accidentally assumed from the active core repository status.

### Phase 2F — native animation, touch and haptics

**Source implementation score: 9.2 / 10**  
**Status:** native interaction architecture integrated; device smoothness/appropriateness evidence open.

Verified source:

- shared native Reanimated Pressable/Button motion;
- semantic Expo Haptics service;
- selection haptics for tabs/select/date-time;
- success haptics tied to successful product mutations;
- Reanimated composer enter/exit and cancellation-safe drag settling;
- system reduced-motion ownership.

Open proof:

- real-device latency/frame-time;
- haptic intensity/appropriateness on iOS/Android;
- cancellation/interruption behavior;
- reduced-motion behavior;
- accessibility interaction with haptics/motion.

### Phase 2G — native charts

**Source implementation score: 9.2 / 10**  
**Status:** real native renderer integrated; device performance/accessibility evidence open.

Verified source:

- `react-native-svg` native chart renderer;
- no WebView/Recharts in native core chart path;
- shared chart presentation/scale contract keeps calculation meaning platform-neutral;
- real Today progress rings;
- real Insights trend rendering;
- real Projection chart rendering;
- Gesture Handler/Reanimated scrub interaction;
- target/reference lines, dark/light semantics, reduced-motion-aware motion and accessible point inspection.

Open proof:

- long-range data frame-time/memory;
- horizontal scrub vs vertical list interaction;
- rotation/dynamic layout;
- VoiceOver/TalkBack adjustable point navigation;
- real-device reduced-motion behavior.

### Phase 2H — camera, barcode and assisted entry

**Source implementation score: 8.9 / 10**  
**Status:** full native source flow present; camera/backend/device proof open.

Verified source:

- Expo Camera native ownership;
- browser camera/ZXing remains web-only;
- barcode recognition, torch, duplicate suppression, manual fallback and cancellation guards;
- meal-photo capture, front/back camera, torch, zoom, preview/retake and background camera unmounting;
- image resize/compression via Expo ImageManipulator;
- shared scanner result/error normalization;
- backend-owned provider/quota/storage authority;
- real Quick Log and Meals scanner consumers;
- native food-image upload/display/thumbnail/delete contract and failure cleanup.

Open proof:

- real camera permission states and Settings return;
- camera unavailable/background/foreground/rotation;
- representative hardware torch/zoom;
- continuous real-package duplicate scanning;
- meal-photo capture/estimate/upload/save lifecycle;
- deployed scanner Functions and provider/quota behavior;
- accessibility.

### Phase 2I — RevenueCat native billing

**Source implementation score: 8.8 / 10**  
**Status:** real native purchase/restore source present; store-console/device/webhook evidence open.

Verified source:

- `react-native-purchases` native provider;
- Firebase UID as RevenueCat App User ID;
- exact `default` / `premium` / `$rc_monthly` / `$rc_annual` / product ID contract;
- native Premium purchase/restore UI;
- Firestore entitlement remains durable authority;
- purchase success does not directly grant durable entitlement from client UI;
- existing RevenueCat webhook remains normalization owner;
- production fails closed without platform-specific public SDK key;
- CNG-owned Android `singleTop` purchase-return configuration.

Open proof:

- real App Store / Play products and RevenueCat platform keys;
- dashboard offering/package mapping;
- purchase cancellation/success/background return/account switch;
- restore purchases;
- webhook production delivery and Firestore propagation;
- relaunch/reinstall/cross-platform recovery;
- TestFlight/Play internal billing QA.

### Phase 2J — analytics, crashes, notifications and consent

**Source implementation score: 8.7 / 10**  
**Status:** native provider source and backend notification paths present; deployment/device/privacy evidence open.

Verified source:

- shared event definitions feed RNFirebase Analytics;
- automatic analytics/screen ownership is controlled so fitmacros remains event authority;
- Crashlytics is native diagnostics and does not become a duplicate analytics stream;
- native consent is persisted with AsyncStorage and the existing Firestore preference contract;
- Profile exposes native Analytics and Marketing/Personalization preferences;
- Expo Notifications permission request is contextual, not startup-time;
- local daily reminder plus authenticated account-alert purpose model;
- server-owned notification preferences/token registration/push delivery/cleanup;
- logout/account deletion/DeviceNotRegistered cleanup paths.

Open proof:

- Functions deployment;
- EAS project ID/push configuration;
- APNs/FCM delivery on devices;
- notification navigation/resume behavior;
- Crashlytics crash capture in preview/production;
- Analytics consent/event delivery without duplication;
- App Store privacy / Play Data Safety verification.

**Architectural inconsistency found:** `src/platform/consent/consentService.native.ts` still reports a pending native consent adapter even though the active native consent behavior is implemented through `useConsentPreferences.native` + shared consent runtime. The stale adapter appears unused in the real Phase 2J path, so this is not currently proven as a runtime blocker, but it should be reconciled before release to avoid future callers observing a false `pending` platform status.

### Phase 2K — native AdMob

**Source implementation score: 8.6 / 10**  
**Status:** native ads source integrated with strong gates; live/device/store privacy evidence open.

Verified source:

- `react-native-google-mobile-ads` + Expo Tracking Transparency;
- AdSense remains web-only;
- native placements exist in Today, History, Insights, Quick Log and Meals;
- Premium `adFree` suppression occurs before ad request;
- product Marketing/Personalization consent is required before provider initialization;
- UMP precedes AdMob initialization;
- iOS ATT is contextual rather than startup-time;
- live ads fail closed unless explicit live flag and real platform/unit IDs are configured;
- Google test IDs provide development fallback.

Open proof:

- live App IDs/unit IDs and test-device policy;
- UMP flow on real iOS/Android;
- ATT timing and IDFA behavior;
- Premium/consent suppression observed on device before requests;
- ad loading/error/layout behavior;
- store privacy/policy disclosures.

## Cross-cutting architecture audit

### Strong findings

1. **Expo/React Native ownership is real.** `expo-router/entry`, Metro, Expo Router, CNG and EAS profiles are authoritative.
2. **Retired architecture did not re-enter the forward tree.** No active Vite/Capacitor package/config or `src/legacy-app` exists.
3. **Core native UI is not a WebView.** Native routes resolve to React Native feature owners; chart/camera/billing/notification/ad SDKs are native providers.
4. **Platform specialization is correctly used.** `.web` and `.native` owners isolate provider/runtime differences without duplicating Brain/domain behavior.
5. **Business logic remains shared.** The audit found no reason to classify Brain/domain/store architecture as duplicated per platform.
6. **Native feature integration corrected the earlier placeholder problem.** Core product tabs now use real stores/view models/repositories and real RN list/form/composer primitives.
7. **CNG discipline is maintained.** Generated root `ios/` and `android/` remain absent.
8. **Provider fail-closed behavior is generally strong.** Missing signing/provider/live-ad/store configuration does not get guessed into production readiness.

### Material gaps / risks before more development

#### 1. Root dependency lock is materially stale — highest immediate priority

`package.json` declares 40 runtime dependencies; the root `package-lock.json` top-level dependency map contains only 19. **21 accepted Phase 2 dependencies are absent from the root lockfile.** They are:

- `@expo/ui`
- `@react-native-async-storage/async-storage`
- `@react-native-firebase/app`
- `@react-native-firebase/auth`
- `@react-native-firebase/firestore`
- `@react-native-google-signin/google-signin`
- `expo-apple-authentication`
- `expo-build-properties`
- `expo-crypto`
- `react-native-purchases`
- `react-native-gesture-handler`
- `react-native-keyboard-controller`
- `expo-haptics`
- `expo-camera`
- `expo-image-manipulator`
- `react-native-svg`
- `@react-native-firebase/analytics`
- `@react-native-firebase/crashlytics`
- `expo-notifications`
- `react-native-google-mobile-ads`
- `expo-tracking-transparency`

This is an intentional deferred state from the sequencing workflow, not evidence of code corruption. It now must be reconciled before any more native phase implementation because every later validation depends on the actual installed graph.

The Functions `package.json` and `functions/package-lock.json` are declaration-aligned.

#### 2. Accumulated native runtime has not been rebuilt after the dependency additions

The project has source implementations across auth, navigation, keyboard, gestures, camera, charts, RevenueCat, Analytics/Crashlytics, Notifications and AdMob, but no current clean CNG/iOS/Android/EAS proof exists against the accumulated Phase 2B–2K dependency set.

This is the core validation debt and is the reason development should pause here.

#### 3. Pending Firebase deployment is now significant

Accepted source changes from the corrective pass, Phase 2H and Phase 2J modified Firebase Functions behavior relied on by native flows. A ZIP/source pass is not a deployment. Before real device QA can be treated as end-to-end evidence, the updated Functions path must be dependency-tested, rules-tested where applicable, explicitly authorized for deployment, deployed through the repository workflow and smoke-verified.

#### 4. External provider/signing state remains unproven

Still open: real Android signing/OAuth fingerprints, Apple provider configuration, preview/production Firebase native registrations, association files, EAS credentials/builds, RevenueCat store configuration, push credentials/project ID, AdMob live IDs, UMP/ATT behavior and store privacy disclosures.

#### 5. Secondary native repository parity needs a deliberate release review

The active native Firebase service intentionally retains pending adapters for several secondary capabilities. Admin/API may remain web-focused under the plan, but profile image, account lifecycle, session warmup, Brain memory and quota/claims responsibilities must be explicitly classified as either required for native release, intentionally web/server-only, or safely unused. Do not let the `mode: active` status of the core repository set obscure those pending members.

#### 6. Native consent service status is stale

As noted under Phase 2J, the dedicated `consentService.native.ts` still reports pending even though the actual native consent runtime is active through a different seam. Reconcile or deprecate that adapter before release.

#### 7. Some native public/utility presentation remains intentionally lightweight

Public native pages can open the canonical web page, and Admin/Wiki are intentionally web-focused. That is compatible with the master plan, but current native public copy still contains migration-phase language. Remove developer/migration wording from user-facing native surfaces before store release.

#### 8. Documentation had top-level drift

Before this audit, several top-level instructions/readmes still described Phase 2G as the latest checkpoint even though Phase 2J/2K had been implemented. This audit delivery reconciles those current-state statements and establishes the validation campaign as the next stop boundary.

## Validation actually run during this audit

Environment:

- audit container Node: `v22.16.0`
- repository pin: Node `22.23.1`
- npm: `10.9.2`
- no root `node_modules`
- no `functions/node_modules`

The Node patch mismatch is noted because source validators are plain/static checks; formal validation must use the repository-pinned Node line.

### Accumulated source gate

Command:

```bash
npm run migration:phase2a2k:source:validate
```

Result: **PASS**.

This proves the repository's source/configuration/boundary assertions through Phase 2K. It does not prove dependency resolution, native compilation, provider configuration, device behavior or store readiness.

### Functions helper tests runnable without installed Firebase Functions dependencies

Sixteen helper-test files ran successfully, totaling **108 passing tests**. The passing suites included account deletion, admin, billing, daily-log mutations, email templates, food scanner, meal images, native notifications, observability, Paddle billing, RevenueCat billing, submission attachments/message-quality/security, template mutations and usage quotas.

Six Functions test files were **blocked by the intentionally absent `functions/node_modules`**, not recorded as failures of implementation behavior:

- `contactSubmissionHelpers.test.js`
- `feedbackSubmissionHelpers.test.js`
- `magicLinkEmailHelpers.test.js`
- `resendHelpers.test.js`
- `submissionBotProtectionHelpers.test.js`
- `welcomeEmailHelpers.test.js`

The blockers were unresolved imports such as `firebase-functions/logger` or `firebase-functions/params`. These must be rerun after `npm --prefix functions ci`.

## Formal status — what may and may not be claimed

### May be claimed now

- Expo/React Native/RNW is the forward architecture.
- Phase 2A–2K source implementations exist and the aggregate source audit passes.
- Core native feature routes are real RN product surfaces, not migration placeholder cards.
- Platform-native SDK ownership is implemented for the Phase 2B–2K areas described above.
- Vite/Capacitor/WebView core mobile ownership has not been restored.

### Must not be claimed yet

- Phase 2A–2K formally closed.
- iOS/Android clean builds against the current dependency set.
- EAS builds passed for the current dependency set.
- real-device lifecycle/performance/accessibility passed.
- Apple/Google provider/signing/link configuration complete.
- updated Firebase Functions deployed.
- RevenueCat real store products/purchases/restores verified.
- push notifications delivered in production-like native builds.
- AdMob live policy/UMP/ATT/store disclosure verified.
- TestFlight/Play internal testing completed.
- native release readiness or store readiness.

## Mandatory validation campaign before Phase 2L

The next session should **validate, not implement another migration phase**. Use `POST-PHASE2K-VALIDATION-PLAN-2026-09-13.md` as the operational checklist.

The minimum validation campaign is:

1. regenerate the root lockfile from the accepted `package.json` using the public npm registry;
2. prove clean reproducible root and Functions installs;
3. run accumulated source + focused Phase 2 tests + strict TypeScript;
4. run Expo variant/dependency/Doctor checks;
5. run clean isolated development CNG generation;
6. run current Expo web build and web runtime regression;
7. run full Functions tests and Firestore rules/emulator tests;
8. on the Mac/native environment, compile and launch iOS and Android development builds;
9. obtain EAS development build evidence;
10. configure/verify outstanding signing/provider/link/store/push/ad values without guessing;
11. after explicit deployment authorization, deploy the pending Firebase backend changes and smoke them;
12. execute a real-device QA matrix across auth, onboarding/profile, Today, History, Quick Log, Meals/scanner, Insights/charts, Projection, Premium/RevenueCat, notifications, consent/analytics/crashes, ads, keyboard/composers/lists/motion/accessibility;
13. only then decide whether Phase 2L may proceed.

## Recommended stop boundary

**Stop further feature/migration implementation at this audit checkpoint.** Resolve the dependency lock and gather accumulated native/runtime evidence first. This is the first point since Phase 2B where the volume of deferred native dependencies and external integrations is high enough that continuing without a build/device checkpoint would create avoidable diagnostic risk.

After validation, the next master-plan implementation phase is Phase 2L (native offline/background/future health-integration policy), followed by Phase 2M release gating. Phase 2L must be re-read from the original master plan before implementation; do not infer its scope from this audit.
