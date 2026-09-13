# Phase 2F — Native animation, touch and haptics

Date: 2026-09-13

Status: `source_implementation_complete_runtime_validation_deferred`

Checkpoint: `native_motion_touch_haptics_source_complete`

## Scope

This checkpoint implements the controlling master-plan Phase 2F scope on top of the accepted Phase 2A–2E native feature-integration corrective repository. The implementation goal is native-quality interaction behavior now; device proof remains a later validation gate.

The controlling requirements are:

1. native `Pressable` / Reanimated press states and meaningful haptics;
2. transform/opacity/UI-thread animation for high-frequency motion rather than per-frame React state;
3. interruptible, cancellation-safe gesture-linked movement;
4. system reduced-motion support with readable non-motion states.

## Implemented source architecture

### Native press feedback

`src/components/primitives/Pressable.native.tsx` is now the native physical-feedback owner. It uses Reanimated shared values for scale/opacity, cancels an in-flight reaction before starting the next one, and applies system reduced-motion semantics. The universal/web fallback remains non-haptic and preserves the existing browser interaction path.

`Button` opts into the standard native press profile by default. `Select` and native date/time controls use a subtler profile where a full button reaction would be too strong. Motion profiles are centralized in `pressMotionContract.ts`; feature screens do not invent per-screen press transforms.

### Native haptics

`src/platform/haptics/hapticsService.native.ts` is active through `expo-haptics` and preserves the existing platform-service contract. Selection feedback is used for native tab/option/picker selection. Success feedback is emitted only after real successful product actions such as logging, deleting, saving profile/onboarding data, template mutation and feedback submission.

Haptics are deliberately best-effort. Unsupported hardware, device settings or provider failures cannot block the product action. The web adapter remains a no-op and native haptics do not leak into the web bundle.

### Composer motion and gesture safety

`ComposerShell.native.tsx` now owns native panel/backdrop entrance and exit with Reanimated transform/opacity. The sheet pan remains handle-only so scrolling and dismissal do not compete. Gesture begin cancels in-flight translation, successful dismissal completes on the UI-thread animation path before scheduling the React close callback, and cancellation/finalization springs the sheet safely back to rest.

There are no current product-native reorder or carousel gestures in this checkpoint. Phase 2F therefore does not invent new product behavior merely to satisfy a technology checklist. Any future swipe/reorder/carousel interaction must use the same interruptible/cancellation-safe UI-thread contract.

### Reduced motion

The native interaction root installs `ReducedMotionConfig` with the system preference. Phase 2F Reanimated timing/spring calls explicitly use system reduced-motion semantics. Visual state remains available through color/layout/content even when transform/opacity motion is suppressed; reduced motion is not implemented as a slower decorative animation.

## Product integration

Phase 2F is integrated into real native product surfaces rather than infrastructure-only placeholders:

- primary native tab selection uses selection haptics;
- native Select/date-time selection uses selection haptics;
- Today delete, History adjustment/delete, Quick Log add/delete, Meals save/log/delete, Profile save, Onboarding completion and Feedback submit use success haptics after successful completion;
- shared Button/native Pressable consumers inherit native Reanimated press feedback without duplicating motion logic per screen;
- real History/Quick Log/Meals composers inherit the hardened native composer motion because they already consume the shared Phase 2D composer shell.

## Validation performed in Workflow 1

The following source/code-audit gates pass in the packaging environment:

- `npm run migration:phase2f:source:validate`
- `npm run migration:phase2a2f:source:validate`
- JavaScript/module syntax checks for the Phase 2F validator and changed Admin Wiki data
- syntax-only TypeScript/TSX transpilation for changed Phase 2F source files
- JSON parsing for `package.json` and Phase 2F evidence
- high-risk ownership diff confirming no Phase 2F changes to Brain/domain/stores/data/Functions/app config
- generated root `ios/` / `android/` absence check

These are source-evidence gates. They do not replace dependency-backed TypeScript, native builds or device interaction/performance evidence.

## Deferred evidence

Still required before Phase 2F can be formally closed/release-accepted:

- regenerate the intentionally deferred root `package-lock.json` from the accepted `package.json` and install dependencies;
- run `npm run migration:phase2f:validate` and the aggregate dependency-backed Phase 2 validation;
- run Expo dependency/Doctor checks and clean CNG generation;
- compile/launch current iOS and Android development builds and later EAS builds;
- real-device press responsiveness, interruption/cancellation and composer drag behavior;
- real-device haptic appropriateness/support behavior on representative iPhone and Android hardware;
- VoiceOver/TalkBack and dynamic-text interaction QA;
- reduced-motion QA with the OS accessibility setting enabled;
- frame-time/perceived-smoothness checks on representative current iPhone and lower/mid Android devices.

## Dependency and deployment impact

Phase 2F adds `expo-haptics` `~57.0.2` to the accepted package declaration set. The existing root lockfile remains intentionally unreconciled under the user's current deferred-validation sequencing direction; do not roll `package.json` backward to make the old lock agree.

Because Phase 2F adds a native dependency, a fresh native binary is required when native validation/release resumes; it is not an old-binary EAS Update-only change.

Phase 2F itself does not change Firebase Functions/rules/indexes/storage and therefore adds no new Firebase deployment requirement. The already-recorded Phase 2A–2E corrective `functions/index.js` deployment requirement remains open independently.

## Next phase

The controlling next master-plan phase is **Phase 2G — native charts**. Phase 2G is not started by this checkpoint and requires explicit user authorization.
