# fitmacros Workflow 1 React Native completion audit

Date: 2026-09-14  
Workflow: Workflow 1 - StackBlitz / code-audit-first development  
Baseline audited: `fitmacros-post-phase2k-stage6-compile-pass-launch-handoff-2026-09-13-full-repo.zip`  
Baseline SHA-256: `4bdced7cd1c4d02b1badc9a7ad4fda100259063776cfdfb008831105fa54cdcf`

## Executive conclusion

The accepted repository is a genuine Expo/React Native universal application, not a Vite/Capacitor wrapper. Phase 2A through Phase 2K source implementation is present and the aggregate source validator passes. The strongest native compile evidence already gathered also remains meaningful: the real iOS development application compiled successfully and Android `:app:assembleDebug` compiled successfully after the approved exact `react-native-google-mobile-ads@16.3.4` compatibility pin.

The project is therefore past foundation work. The remaining daytime objective is not another rewrite and not broad feature reimplementation. It is a focused React Native completion pass: read Phase 2L literally, avoid speculative background/health work, close any real native release-parity source gaps, prepare Phase 2M evidence paths, and leave runtime/device/provider/store/configuration proof explicitly deferred until Workflow 2 at home.

This audit intentionally separates **source implementation completeness** from **release validation completeness**. Phase 2M is an evidence gate and cannot be marked passed in StackBlitz.

## Source-of-truth status

The repository audited here is the exact final Stage 6 handoff artifact that the user subsequently restored into the cleaned StackBlitz/GitHub `main` workflow. The user reported the restored repository was committed/pushed and the web deployment was healthy. This audit does not independently relabel that deployment as a formal production validation gate; the code in the handoff repository remains the audited implementation basis.

The authoritative migration scope remains the original Universal React Native Migration Master Plan. The authoritative PDF is intentionally unchanged.

## Code-based validation replayed for this handoff

The following repository-owned checks were executed against the audited source in this handoff environment:

- `npm run migration:phase2a2k:source:validate` - **PASS**
- `npm run repo:hygiene:validate` - **PASS**
- `npm run expo:forward:validate` - **PASS**
- `npm run migration:phase1l:source:validate` - **PASS**
- `npm run migration:phase1m:source:validate` - **PASS**

The Phase 1M source validator reports 48 routes and 18 integrations and still correctly leaves runtime evidence rows open. These are source/static checks only; they do not replace native install/launch, real-device, store, provider, or accessibility proof.

## Current implementation audit

| Area | Current verified source state | Validation state |
| --- | --- | --- |
| Expo universal ownership | Expo SDK 57, Expo Router, React Native / React Native Web, Metro/static Expo web output own the active frontend | Source validators PASS; web/runtime evidence previously gathered |
| Legacy runtime retirement | Active Vite/Capacitor application ownership is absent; legacy rollback evidence is retained separately | Expo-forward validator PASS |
| CNG/native roots | Root `ios/` / `android/` are not source of truth; CNG owns generation | Source/prebuild evidence PASS; generated projects remain uncommitted |
| Phase 2A identity/builds | development/preview/production identity model and EAS/CNG source contracts exist | Source complete; signing/provider evidence deferred |
| Phase 2B auth/deep links | native auth/link source path and return intent exist | Source/focused tests previously green; provider/link-association evidence deferred |
| Phase 2C shell/navigation | Stack-over-Tabs, native safe-area/status-bar and route restoration source exists | Source complete; device navigation QA deferred |
| Phase 2D keyboard/forms/composers | native keyboard-aware forms, date/time controls and composer shell/gesture contract exist | Source complete; device keyboard/composer QA deferred |
| Phase 2E lists/performance | native virtualized owners are integrated into real product screens | Source complete; representative device performance proof deferred |
| Phase 2F motion/haptics | shared native motion, Reanimated interaction and semantic haptics source exists | Source complete; reduced-motion/device feel QA deferred |
| Phase 2G charts | native `react-native-svg` chart rendering is integrated for Today/Insights/Projection while web retains Recharts | Source complete; device performance/accessibility proof deferred |
| Phase 2H camera/scanner | Expo Camera, barcode/photo flows and shared backend/scanner contracts are integrated | Source complete; permissions/hardware/backend deployment proof deferred |
| Phase 2I billing | RevenueCat React Native purchase/restore source with Firebase UID identity and Firestore entitlement authority exists | Source complete; real store products/keys/device/webhook proof deferred |
| Phase 2J analytics/crash/notifications/consent | RNFirebase analytics/Crashlytics, Expo Notifications, native consent hook/storage and backend notification source exist | Source complete; deployment/push/device/privacy proof deferred |
| Phase 2K AdMob | native AdMob + UMP/ATT policy, Premium/consent gating and native placements exist; web stays AdSense-owned | Source complete; live IDs/device/privacy proof deferred |
| Native compiles | real iOS `fitmacrosdev` application compile PASS; Android `:app:assembleDebug` PASS after exact AdMob 16.3.4 pin | Compile PASS; install/launch smoke still deferred |
| Backend tests | Functions 133/133 and Firestore emulator/rules 43/43 were previously proven | PASS at recorded Stage 5 checkpoint; no Firebase deployment performed |

## Architecture findings that must be preserved

- Shared Brain/domain/store ownership is already established and must not be duplicated inside native screens.
- Web and native provider seams are materially separated with `.web` / `.native` boundaries.
- `NativeProductRuntime.web.tsx` is an intentional web passthrough that prevents native provider parsing/leakage into Expo web route discovery.
- `scripts/compile-expo-native-development.mjs` must continue copying repository-owned `config/firebase/` and `plugins/` inputs into disposable CNG workspaces.
- iOS compile validation must select the exact application scheme derived from `fitmacrosdev.xcworkspace`; arbitrary CocoaPods schemes are invalid evidence.
- The original Mac repository path must not be moved merely to work around the Expo Constants path-with-spaces issue. Native compile validation uses the disposable no-space copy instead.
- `react-native-google-mobile-ads` must remain exactly `16.3.4` until a separate compatibility upgrade is justified by evidence.
- Do not opportunistically run `npm audit fix` / `--force` during migration completion.

## Remaining source-development work - code audit first

### 1. Phase 2L must stay narrow

The authoritative Phase 2L requirement is **Offline, background and future health integration**. Its explicit direction is:

- native offline behavior belongs to RNFirebase Firestore persistence/local state, not the PWA service worker model;
- background processing is added only for a real product requirement;
- HealthKit/Health Connect, widgets, Live Activities, Apple Watch and Wear OS are later capabilities;
- speculative future integrations must not block the first mobile release.

No background-task, HealthKit/Health Connect, widget, Live Activity or watch dependency is present in the accepted repository. That is currently correct. Do not manufacture Phase 2L work merely to create code. Audit actual offline/network-loss behavior and add only the minimum source policy/tests/configuration that the product requires for first release.

### 2. Secondary native Firebase repository parity requires explicit classification

`src/data/firebase/firebaseDataService.native.ts` is active for core repositories but still spreads compile-safe pending fallbacks for secondary capabilities. The remaining pending members verified in current source are:

- `brainMemory`
- `profileImages`
- `sessionWarmup`
- `usageQuota`
- `adminClaims`
- `accountLifecycle`
- `adminApi`

This does **not** mean all seven should automatically be implemented. The next source pass must trace real native consumers and master-plan parity requirements first.

Current likely disposition to verify in code:

- **Brain memory:** release-parity candidate because Brain/domain behavior must remain shared and durable where the product depends on it.
- **Profile images/avatar:** release-parity candidate; web Profile supports photo/avatar behavior while native `ProfileNativeScreen` currently exposes body/target/privacy fields only.
- **Session warmup:** audit against native auth/session lifecycle before deciding whether a dedicated repository implementation is needed.
- **Usage quota:** audit current scanner/backend ownership; do not copy browser `localStorage` quota caching into native. Implement only if native callers need this repository contract.
- **Account lifecycle:** release-parity candidate because account deletion/restoration is a user-facing product capability and currently lacks an equivalent native repository implementation.
- **Admin claims / admin API:** likely allowed to remain web-focused if native Admin intentionally routes users to the web workspace. Verify this against the master plan and actual route ownership rather than implementing an unnecessary native admin console.

### 3. Native consent adapter status is stale

`src/platform/consent/consentService.native.ts` still reports provider `native-consent-pending`, mode `pending`, and `available: false` even though Phase 2J's actual native consent path is active through `useConsentPreferences.native`, AsyncStorage, Firestore preference persistence and the native Profile privacy controls.

This is an architectural inconsistency. Reconcile the platform service contract with the actual active native consent owner, or explicitly deprecate the unused seam. Do not create a second consent state model.

### 4. Native Profile parity remains incomplete

`src/features/profile/native/ProfileNativeScreen.tsx` currently implements information, BMR/TDEE, privacy preferences, targets and save behavior. The web Profile also owns avatar/photo behavior and broader account-management surfaces. The next pass must audit what belongs in native Profile versus More/account routes and close required first-release parity without copying DOM/CSS components.

### 5. Admin/Wiki and web-focused utility surfaces are not automatically gaps

Native Admin and Wiki routes intentionally use `WebFocusedUtilityNativeScreen`, telling users those workspaces are available on `fitmacros.app`. The master plan explicitly permits public/marketing or web-focused utility specialization. Keep this pattern if product scope does not require full native Admin/Wiki. Do not treat every web-only utility as a parity failure.

### 6. Phase 2M can be prepared but not passed in Workflow 1

Source-side Phase 2M preparation can include:

- closing real source-parity gaps found above;
- adding focused tests/validators for new native repository seams;
- making release configuration fail closed when required values are missing;
- tightening durable release/privacy/checklist documentation;
- ensuring no user-facing migration placeholders remain in normal product flows;
- preserving web/PWA regression safety.

But Phase 2M itself remains an evidence gate requiring native builds/devices, accessibility, TestFlight/Play internal testing, store/provider configuration and production monitoring evidence.

## Deferred Workflow 2 / configuration queue

The user has explicitly chosen to finish source development first and perform validation/configuration later at home. The following remain deferred, not failed and not passed:

- Android APK install + protected-route `/today` runtime smoke;
- iOS Simulator install + protected-route runtime smoke;
- EAS development builds/credentials;
- current iPhone + representative Android real-device QA;
- cold/warm start, resume, auth, onboarding, logging, history, composers, keyboard, meals, Insights, Premium/restore, network loss/recovery, deep links and permission QA;
- VoiceOver/TalkBack, dynamic type/font scaling, reduced motion and touch-target QA;
- Apple Team ID / associated domains / Firebase iOS registration evidence;
- Android signing SHA-1/SHA-256 / Google OAuth / App Links evidence;
- RevenueCat production iOS/Android SDK keys, App Store/Play products, offering/package mapping, purchase/restore and webhook propagation;
- Expo push project/credentials/APNs/FCM delivery;
- native Analytics/Crashlytics delivery under consent;
- AdMob live App IDs/unit IDs, UMP, ATT/IDFA, test-device configuration and store privacy declarations;
- pending Firebase Functions deployment and post-deploy verification, only after explicit authorization;
- TestFlight and Play internal testing;
- final production native submission.

## Recommended daytime completion sequence

1. Re-read Phase 2L from the authoritative master plan and audit actual offline/network-loss ownership before writing code.
2. Perform a consumer-level audit of every pending native Firebase repository member.
3. Close only required first-release native parity gaps, starting with the highest-confidence user-facing gaps such as profile image/account lifecycle if current consumers confirm them.
4. Reconcile the stale native consent service status with the active consent runtime.
5. Run phase-specific source validators/tests plus the aggregate Phase 2 source validator, strict TypeScript, repository hygiene and web regression checks after each approved corrective.
6. Prepare Phase 2M source/checklist state without marking its native/device/provider/store gates passed.
7. Produce one final daytime implementation-complete repository ZIP.
8. At home, resume Workflow 2 using that newest repository and execute the deferred runtime/configuration/release evidence campaign.

## Handoff classification

**Current source state:** Phase 2A-2K source implementation accepted; Stage 6 real native compiles green; remaining React Native source-completion work is narrow and audit-driven.  
**Daytime objective:** complete remaining source implementation and Phase 2M source preparation.  
**Validation truth:** native runtime/device/provider/store/configuration evidence remains deferred to Workflow 2.  
**Release status:** not release-ready yet; Phase 2M remains open.
