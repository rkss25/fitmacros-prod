#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

for (const required of [
  'src/runtime/native/NativeInteractionProvider.tsx',
  'src/runtime/native/NativeInteractionProvider.native.tsx',
  'src/components/primitives/Input.types.ts',
  'src/components/primitives/Input.native.tsx',
  'src/components/primitives/nativeInputIntent.ts',
  'src/components/primitives/FormScrollView.tsx',
  'src/components/primitives/FormScrollView.native.tsx',
  'src/components/primitives/DateTimeField.tsx',
  'src/components/primitives/DateTimeField.web.tsx',
  'src/components/primitives/DateTimeField.native.tsx',
  'src/components/primitives/dateTimeFieldModel.ts',
  'src/components/primitives/composer/ComposerContent.native.tsx',
  'src/components/primitives/composer/ComposerShell.native.tsx',
  'src/components/primitives/composer/composerGestureContract.ts',
]) {
  assert(exists(required), `Missing Phase 2D source owner: ${required}`);
}

if (!failures.length) {
  const packageJson = JSON.parse(read('package.json'));
  const deps = packageJson.dependencies || {};
  assert(deps['react-native-keyboard-controller'] === '1.21.9', 'Phase 2D must declare the Expo 57-compatible Keyboard Controller version 1.21.9.');
  assert(deps['react-native-gesture-handler'] === '~2.32.0', 'Phase 2D must declare the Expo 57-compatible Gesture Handler version ~2.32.0.');
  assert(deps['@expo/ui'] === '~57.0.17', 'Phase 2D must declare the Expo SDK 57 native UI package for platform date/time controls.');
  assert(packageJson.scripts?.['migration:phase2d:source:validate'] === 'node ./scripts/validate-phase2d-native-interactions.mjs', 'package.json must expose the Phase 2D source audit.');

  const rootLayout = read('src/app/_layout.tsx');
  assert(rootLayout.includes('NativeInteractionProvider'), 'Root Expo layout must install the platform interaction provider boundary.');

  const nativeProvider = read('src/runtime/native/NativeInteractionProvider.native.tsx');
  for (const required of [
    'GestureHandlerRootView',
    'KeyboardProvider',
    'preload={false}',
  ]) {
    assert(nativeProvider.includes(required), `Native interaction provider is missing required Phase 2D ownership: ${required}`);
  }
  for (const forbidden of ['window.', 'document.', 'visualViewport', 'Capacitor']) {
    assert(!nativeProvider.includes(forbidden), `Native interaction provider must remain browser/Capacitor-free (${forbidden}).`);
  }

  const nativeInput = read('src/components/primitives/Input.native.tsx');
  for (const required of [
    '<TextInput',
    'keyboardIntent',
    'keyboardType=',
    'returnKeyType=',
    'autoComplete=',
    'textContentType=',
    'secureTextEntry=',
  ]) {
    assert(nativeInput.includes(required), `Native Input is missing required keyboard/autofill semantics: ${required}`);
  }

  const inputIntent = read('src/components/primitives/nativeInputIntent.ts');
  for (const intent of ['email', 'password', 'decimal', 'integer', 'search', 'name', 'url']) {
    assert(inputIntent.includes(`${intent}: {`), `Native input intent mapping is missing: ${intent}`);
  }
  assert(inputIntent.includes("autoComplete: 'current-password'"), 'Password intent must use the cross-platform React Native current-password autofill token.');

  const nativeFormScroll = read('src/components/primitives/FormScrollView.native.tsx');
  for (const required of ['KeyboardAwareScrollView', 'bottomOffset=', 'keyboardDismissMode=', "'interactive'", "'on-drag'"]) {
    assert(nativeFormScroll.includes(required), `Native form scroll owner is missing keyboard-aware behavior: ${required}`);
  }
  for (const forbidden of ['KeyboardAvoidingView', 'visualViewport', 'window.', 'document.', 'Capacitor']) {
    assert(!nativeFormScroll.includes(forbidden), `Native form scroll owner must not use retired browser/Capacitor keyboard mechanisms (${forbidden}).`);
  }

  const composerContent = read('src/components/primitives/composer/ComposerContent.native.tsx');
  assert(composerContent.includes('FormScrollView'), 'Native ComposerContent must use the shared keyboard-aware form scroll owner.');
  assert(composerContent.includes('keyboardBottomOffset'), 'Native ComposerContent must expose focused-field keyboard clearance.');

  const composerShell = read('src/components/primitives/composer/ComposerShell.native.tsx');
  for (const required of [
    'Gesture.Pan()',
    'GestureDetector',
    'useSharedValue',
    'useAnimatedStyle',
    'withSpring',
    'withTiming',
    'scheduleOnRN',
    'dragHandleArea',
    'useWindowDimensions',
    'SafeAreaView',
  ]) {
    assert(composerShell.includes(required), `Native composer shell is missing Phase 2D gesture/sheet behavior: ${required}`);
  }
  assert(composerShell.includes("from 'react-native-worklets'"), 'Native composer shell must schedule UI-thread completion back to RN through the React Native Worklets boundary.');
  assert(!composerShell.includes('runOnJS'), 'Native composer shell must not use deprecated Reanimated runOnJS in the Phase 2D implementation.');
  for (const forbidden of ['KeyboardAvoidingView', 'visualViewport', 'window.visualViewport', 'Capacitor']) {
    assert(!composerShell.includes(forbidden), `Native composer shell must not copy legacy web/WebView keyboard logic (${forbidden}).`);
  }
  const gestureContract = read('src/components/primitives/composer/composerGestureContract.ts');
  assert(gestureContract.includes("'worklet';"), 'Composer drag decision contract must be worklet-safe because production calls it from the gesture UI runtime.');
  assert(composerShell.includes('shouldDismissComposerGesture({'), 'Native composer shell must execute the unit-tested drag dismissal contract.');
  assert(
    composerShell.indexOf('<GestureDetector gesture={panGesture}>') < composerShell.indexOf('style={styles.dragHandleArea}'),
    'Drag recognizer must stay scoped to the dedicated handle so composer scrolling owns content gestures.',
  );

  const dateTimeNative = read('src/components/primitives/DateTimeField.native.tsx');
  for (const required of [
    "from '@expo/ui/community/datetime-picker'",
    'mode={mode}',
    'minimumDate={minimumDate}',
    'maximumDate={maximumDate}',
    "Platform.OS === 'android' ? 'dialog' : 'inline'",
  ]) {
    assert(dateTimeNative.includes(required), `Native DateTimeField is missing platform picker behavior: ${required}`);
  }

  const dateTimeWeb = read('src/components/primitives/DateTimeField.web.tsx');
  assert(dateTimeWeb.includes('<input'), 'Web DateTimeField must preserve browser-native semantic input behavior.');
  assert(dateTimeWeb.includes('type={mode}'), 'Web DateTimeField must use browser date/time input semantics.');
  assert(dateTimeWeb.includes('aria-invalid={Boolean(error)}'), 'Web DateTimeField must expose invalid state when an error is present.');

  const nativeAuthLogin = read('src/features/auth/universal/AuthLoginScreen.native.tsx');
  assert(nativeAuthLogin.includes('<FormScrollView'), 'Native auth login must exercise the shared keyboard-aware form scroll owner.');
  assert(nativeAuthLogin.includes('keyboardIntent="email"'), 'Native auth login must exercise the shared email keyboard/autofill intent.');
  assert(!nativeAuthLogin.includes('<ScrollView'), 'Native auth login must not bypass the Phase 2D form scroll owner.');

  const nativeTabs = read('src/navigation/protected/NativeProtectedTabs.tsx');
  assert(nativeTabs.includes('tabBarHideOnKeyboard: true'), 'Native primary tab bar must hide while keyboard-driven form entry is active.');

  const primitiveBarrel = read('src/components/primitives/index.ts');
  for (const required of ["export * from './FormScrollView';", "export * from './DateTimeField';"]) {
    assert(primitiveBarrel.includes(required), `Universal primitive barrel must export Phase 2D form primitive: ${required}`);
  }

  const nativeSources = [
    nativeProvider,
    nativeInput,
    nativeFormScroll,
    composerContent,
    composerShell,
    dateTimeNative,
  ].join('\n');
  for (const forbidden of ['window.visualViewport', '@capacitor/', 'document.body', 'navigator.userAgent']) {
    assert(!nativeSources.includes(forbidden), `Phase 2D native owners must remain free of browser/WebView workarounds (${forbidden}).`);
  }

  assert(!exists('ios'), 'Generated iOS CNG root must remain absent from repository source.');
  assert(!exists('android'), 'Generated Android CNG root must remain absent from repository source.');
}

if (failures.length) {
  console.error(`Phase 2D native keyboard/forms/composer source validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Phase 2D native keyboard/forms/composer source validation passed.');
console.log('Verified: native interaction providers, keyboard-aware form scrolling, TextInput intent/autofill semantics, Reanimated + Gesture Handler sheet dismissal with handle-only drag arbitration, native date/time picker ownership, keyboard-aware tab behavior, and browser/Capacitor isolation.');
console.log('Dependency-backed TypeScript/tests, CNG, native builds, rotation/hardware-keyboard/Android resize behavior, and physical-device gesture/focus QA remain intentionally deferred evidence.');
