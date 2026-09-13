# Phase 2D — native keyboard, forms, sheets and composers

Status: **source implementation complete for the authorized Phase 2D scope on 2026-09-12; dependency/native runtime validation intentionally deferred by explicit user instruction.** Phase 2D is not formally closed. Phase 2A/2B external/native evidence and Phase 2C runtime evidence remain open and are not relabeled as passed.

> **Post-checkpoint integration note — 2026-09-12:** the later approved Phase 2A–2E corrective pass now gives these primitives real product consumers in Onboarding/Profile and History/Quick Log/Meals. This strengthens integration without changing the deferred runtime/device evidence status. See `PHASE-2A-2E-NATIVE-FEATURE-INTEGRATION-CORRECTIVE.md`.

## Controlling master-plan requirements

The original Universal React Native Migration Master Plan §7.4 defines six Phase 2D requirements:

1. replace the legacy `visualViewport` / Capacitor keyboard hardening with React Native keyboard/focus/inset primitives;
2. use native `TextInput` keyboard types, return keys, autofill and accessibility behavior, with separate web behavior where browser semantics differ;
3. build composer presentation around native sheet/gesture primitives plus shared `ComposerContent`, including internal scrolling, safe areas, keyboard-aware focus and interactive dismissal;
4. use Reanimated + Gesture Handler for gesture-linked movement instead of per-frame React state;
5. define drag-vs-scroll arbitration explicitly and validate long content, lower focused fields, rotation, hardware keyboard and Android resize behavior;
6. use native/platform-appropriate date/time controls behind a shared input abstraction.

This checkpoint implements the source architecture for all six requirements. The runtime/device parts of requirement 5 remain deliberately deferred and are listed below.

## Source implementation

### 1. Native interaction provider boundary

`src/runtime/native/NativeInteractionProvider.native.tsx` now owns the native interaction runtime root. It wraps the application in `GestureHandlerRootView` and `KeyboardProvider`, while the default `NativeInteractionProvider.tsx` is a pass-through web/fallback owner. The root Expo layout imports the platform boundary once; native-only packages therefore do not initialize in the web bundle.

Keyboard preloading is disabled so opening the app does not warm or flash the software keyboard before user intent. This preserves the fitmacros loader/startup philosophy while still providing a single native keyboard context for forms and composers.

No generated `ios/` or `android/` root was added. Persistent ownership remains Expo/CNG source configuration.

### 2. Native form and `TextInput` behavior

`Input.native.tsx` is now the native-specialized implementation of the existing shared `Input` contract. A small `keyboardIntent` contract maps common fitmacros field purposes to appropriate native behavior for:

- ordinary text;
- name entry;
- email;
- password;
- decimal nutrition/weight values;
- integer values;
- search;
- URL entry.

The mapping sets native keyboard/input mode, return-key intent, autofill/content type and secure-entry defaults while preserving caller overrides. Accessibility labels/hints and disabled state continue to come from the shared primitive boundary rather than being rebuilt screen by screen.

`FormScrollView.native.tsx` is the shared native form scroll owner. It uses Keyboard Controller's keyboard-aware scroll behavior so focused lower fields can remain reachable without DOM/viewport calculations. iOS uses interactive keyboard dismissal by default; Android uses drag dismissal. Web/fallback `FormScrollView.tsx` remains a normal React Native Web scroll view and does not import the native keyboard SDK. `AuthLoginScreen.native.tsx` now consumes this owner and uses `keyboardIntent="email"`, so the Phase 2D form seam is exercised by a real native application surface rather than existing only as unused infrastructure.

### 3. Native composer sheet hardening

The Phase 1E `ComposerContent` / `ComposerShell` split is preserved. Phase 2D hardens only the native side:

- `ComposerContent.native.tsx` uses `FormScrollView` for one keyboard-aware internal vertical scroll owner;
- `ComposerShell.native.tsx` removes the Phase 1E `KeyboardAvoidingView` provisional implementation;
- safe-area ownership stays inside the native sheet/panel;
- panel max height follows current window dimensions so rotation changes the available sheet height without hard-coded browser viewport math;
- explicit Close and backdrop dismissal remain available for accessible/non-gesture exit paths;
- the tab bar hides while native keyboard entry is active.

The existing web `BottomComposer` and browser/mobile-web viewport hardening are not moved into native. Web/PWA behavior remains web-owned.

### 4. Reanimated + Gesture Handler dismissal

Native sheet drag movement is owned by a `Gesture.Pan()` recognizer and Reanimated shared values/styles. Per-frame translation does not write React state.

The drag recognizer is intentionally attached only to the dedicated top handle. This is the Phase 2D drag-vs-scroll arbitration rule: the handle owns sheet dismissal, while `ComposerContent` owns vertical scrolling. Long forms therefore do not need competing full-panel pan and scroll recognizers.

A deliberate downward drag/flick dismisses the sheet; ordinary handle movement springs back to rest. The thresholds and worklet-safe dismissal predicate live in `composerGestureContract.ts`, and the production sheet calls that same predicate so the focused unit coverage exercises the actual decision contract instead of a duplicate expression. Completion is scheduled back to the React Native runtime with `scheduleOnRN` from `react-native-worklets`, avoiding the deprecated Reanimated `runOnJS` re-export.

### 5. Platform date/time field

`DateTimeField` is now a shared primitive contract with platform implementations:

- native uses the Expo SDK 57 `@expo/ui` date/time picker surface;
- Android opens the platform picker as a dialog;
- iOS presents the native picker inside a fitmacros modal panel with a Done action;
- web uses semantic browser `<input type="date">` / `<input type="time">` behavior;
- a platform-neutral fallback and local-date model keep local calendar/time values from being silently converted through UTC.

Minimum/maximum date constraints, 24-hour intent and existing accessibility/helper/error roles remain part of the shared field contract.

### 6. Dependency ownership

Phase 2D declares the native interaction dependencies required by the master plan:

- `react-native-gesture-handler`;
- `react-native-keyboard-controller`;
- `@expo/ui`.

`react-native-reanimated` was already present and remains the animation owner. These are native runtime dependency changes, so a clean dependency reconciliation and fresh native binary/CNG validation will be required at the later validation checkpoint.

The root `package-lock.json` is intentionally still the older lock state carried from the accepted Phase 2B delivery. The user explicitly chose to defer dependency reconciliation/validation while making substantial migration progress. Do not edit package declarations backward to match that stale lock; regenerate the lock from the accepted `package.json` when the deferred validation checkpoint begins.

## Release classification

The repository release planner classifies this source change as requiring dependency installation/reconciliation and a fresh native binary/build before native release because Phase 2D adds native runtime dependencies. The change is **not** an EAS Update candidate for an already-built native runtime. If this universal source is later promoted to the web/PWA release branch, the shared-source change also requires the normal Vercel web validation/deploy path. Phase 2D does not change Firebase Functions, Firestore rules/indexes or Storage rules, so **no Firebase deployment is required for Phase 2D itself**. No deployment was performed as part of this source implementation.

## Code-audit evidence recorded now

Current dependency-free source audit:

- `node scripts/validate-phase2d-native-interactions.mjs` — **PASS**;
- `node scripts/validate-phase2c-native-shell.mjs` — **PASS**;
- `node scripts/validate-phase2b-native-auth-links.mjs` — **PASS**;
- `node scripts/validate-phase1h-auth-session.mjs` — **PASS**;
- `node scripts/validate-phase1e-design-system.mjs` — **PASS** after reconciling the stale Phase 1E expectation for provisional `KeyboardAvoidingView` with the approved Phase 2D native composer hardening;
- `node scripts/validate-expo-routing.mjs` — **PASS**;
- `node scripts/validate-phase1l-native-compile-gate.mjs --source-only` — **PASS**;
- `node scripts/validate-expo-only-forward.mjs` — **PASS**;
- Admin Wiki JavaScript syntax checks for the Phase 2D durable-doc updates — **PASS**;
- generated root `ios/` / `android/` remain absent;
- web `BottomComposer` / browser viewport owners are not imported by the new native interaction layer;
- no Brain/domain/data/store/Firebase Functions behavior is changed by Phase 2D.

The new focused unit tests are present for native keyboard-intent mapping, local date/time conversion and composer drag thresholds. They are not claimed as executed until dependencies are reconciled.

## Deferred validation / evidence

By explicit user instruction, the following are intentionally **not** claimed as passed yet:

- root dependency installation / `package-lock.json` regeneration from the current `package.json`;
- `npm run migration:phase2d:test`;
- `npm run migration:phase2d:validate` including strict TypeScript;
- Expo dependency compatibility / Doctor after Phase 2D dependency additions;
- clean development CNG/prebuild with the new native modules;
- iOS compile/launch;
- Android compile/launch;
- EAS native build evidence;
- real-device long-composer scrolling and lower-field focus visibility;
- iOS interactive keyboard dismissal;
- Android software-keyboard resize behavior;
- hardware keyboard behavior;
- rotation while a composer/input is active;
- real-device drag-dismiss/scroll arbitration;
- VoiceOver/TalkBack verification for input, picker and composer dismissal paths.

All still-open Phase 2A/2B/2C evidence remains pending exactly as previously recorded.

## Stop boundary

This was the Phase 2D stop boundary at delivery time. On 2026-09-12 the user explicitly accepted Phase 2D for sequencing for now and authorized Phase 2E. Phase 2D still does not add Phase 2F haptics/touch polish, Phase 2G native charts, camera, RevenueCat, notifications/analytics or AdMob, and its deferred runtime/native evidence remains open.
