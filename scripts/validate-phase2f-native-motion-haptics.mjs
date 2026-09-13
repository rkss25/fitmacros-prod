#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const passes = [];
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const check = (condition, message) => {
  if (condition) passes.push(message);
  else failures.push(message);
};
const includesAll = (relativePath, tokens, label = relativePath) => {
  check(exists(relativePath), `${relativePath} exists`);
  if (!exists(relativePath)) return;
  const source = read(relativePath);
  for (const token of tokens) check(source.includes(token), `${label} includes ${token}`);
};
const excludesAll = (relativePath, tokens, label = relativePath) => {
  if (!exists(relativePath)) return;
  const source = read(relativePath);
  for (const token of tokens) check(!source.includes(token), `${label} excludes ${token}`);
};

console.log('Phase 2F native motion/touch/haptics source audit');

const packageJson = JSON.parse(read('package.json'));
check(packageJson.dependencies?.['expo-haptics'] === '~57.0.2', 'Expo Haptics is declared at the Expo SDK 57-compatible version');
check(Boolean(packageJson.scripts?.['migration:phase2f:source:validate']), 'Phase 2F source validation script is registered');
check(Boolean(packageJson.scripts?.['migration:phase2f:test']), 'Phase 2F focused test script is registered');
check(Boolean(packageJson.scripts?.['migration:phase2f:validate']), 'Phase 2F dependency-backed validation script is registered');

includesAll('src/platform/haptics/hapticsService.native.ts', [
  "from 'expo-haptics'",
  "mode: 'active'",
  'performAndroidHapticsAsync',
  'AndroidHaptics.Segment_Tick',
  'AndroidHaptics.Confirm',
  'AndroidHaptics.Reject',
  'NotificationFeedbackType.Success',
  'NotificationFeedbackType.Warning',
  'NotificationFeedbackType.Error',
  'triggerNativeHaptic',
], 'native haptics service');
includesAll('src/platform/haptics/hapticsService.web.ts', [
  "provider: 'web-noop'",
  "mode: 'noop'",
], 'web haptics service');
excludesAll('src/platform/haptics/hapticsService.web.ts', ['expo-haptics'], 'web haptics service');

includesAll('src/components/primitives/Pressable.native.tsx', [
  'Animated.createAnimatedComponent',
  'useSharedValue',
  'useAnimatedStyle',
  'withTiming',
  'cancelAnimation',
  'ReduceMotion.System',
  'transform: [{ scale: scale.value }]',
  'opacity: opacity.value',
  'hapticsService.implementation?.trigger',
], 'native Pressable');
includesAll('src/components/primitives/pressMotionContract.ts', [
  "subtle: Object.freeze({ scale:",
  "standard: Object.freeze({ scale:",
  'motionTokens.durationMs.fast',
], 'press motion contract');
includesAll('src/components/primitives/Button.tsx', [
  "motion = 'standard'",
  'motion={motion}',
], 'shared Button native motion opt-in');
includesAll('src/components/primitives/Select.tsx', [
  'hapticIntent="selection"',
  'motion="subtle"',
], 'selection control feedback');
includesAll('src/components/primitives/DateTimeField.native.tsx', [
  "triggerNativeHaptic('selection')",
  'motion="subtle"',
], 'native date/time selection feedback');

includesAll('src/runtime/native/NativeInteractionProvider.native.tsx', [
  'ReducedMotionConfig',
  'mode={ReduceMotion.System}',
], 'native reduced-motion root');

includesAll('src/components/primitives/composer/ComposerShell.native.tsx', [
  'cancelAnimation(translateY)',
  '.onFinalize((_event, success)',
  'ReduceMotion.System',
  'animationType="none"',
  'withSpring(0',
  'withTiming(',
  'animatedBackdropStyle',
  'transform:',
], 'native composer motion');
excludesAll('src/components/primitives/composer/ComposerShell.native.tsx', [
  'LayoutAnimation',
  'Animated.timing',
  'visualViewport',
  '@capacitor/',
], 'native composer forward motion boundary');

includesAll('src/navigation/protected/NativeProtectedTabs.tsx', [
  "triggerNativeHaptic('selection')",
  'tabPress',
], 'native tab selection feedback');

for (const [file, token] of [
  ['src/features/dashboard/native/DashboardNativeScreen.tsx', "triggerNativeHaptic('success')"],
  ['src/features/history/native/HistoryNativeScreen.tsx', "triggerNativeHaptic('success')"],
  ['src/features/quick-log/native/QuickLogNativeScreen.tsx', "triggerNativeHaptic('success')"],
  ['src/features/templates/native/FoodLibraryNativeScreen.tsx', "triggerNativeHaptic('success')"],
  ['src/features/profile/native/OnboardingNativeScreen.tsx', "triggerNativeHaptic('success')"],
  ['src/features/profile/native/ProfileNativeScreen.tsx', "triggerNativeHaptic('success')"],
  ['src/features/native/screens/FeedbackNativeScreen.tsx', "triggerNativeHaptic('success')"],
]) {
  includesAll(file, [token], `${file} meaningful outcome haptic`);
}

const nativeInteractionFiles = [
  'src/components/primitives/Pressable.native.tsx',
  'src/components/primitives/composer/ComposerShell.native.tsx',
  'src/platform/haptics/hapticsService.native.ts',
  'src/runtime/native/NativeInteractionProvider.native.tsx',
  'src/navigation/protected/NativeProtectedTabs.tsx',
];
for (const file of nativeInteractionFiles) {
  excludesAll(file, ['@capacitor/', 'visualViewport', 'document.querySelector', 'window.localStorage'], `${file} native-only boundary`);
}

const webFiles = [];
const stack = [path.join(root, 'src')];
while (stack.length) {
  const current = stack.pop();
  for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
    const absolute = path.join(current, entry.name);
    if (entry.isDirectory()) stack.push(absolute);
    else if (/\.web\.(js|jsx|ts|tsx)$/.test(entry.name)) webFiles.push(absolute);
  }
}
for (const absolute of webFiles) {
  const source = fs.readFileSync(absolute, 'utf8');
  check(!source.includes("from 'expo-haptics'") && !source.includes('from "expo-haptics"'), `${path.relative(root, absolute)} excludes Expo Haptics`);
}

check(!exists('ios'), 'generated root ios/ is absent');
check(!exists('android'), 'generated root android/ is absent');

for (const message of passes) console.log(`PASS ${message}`);
if (failures.length) {
  console.error(`\nPhase 2F native motion/touch/haptics source audit failed (${failures.length}):`);
  for (const message of failures) console.error(`- ${message}`);
  process.exit(1);
}

console.log('\nPhase 2F native motion/touch/haptics source audit passed.');
console.log('Verified: native Pressable/Reanimated feedback, active Expo Haptics boundaries, deliberate selection/outcome haptics, cancellation-safe composer drag motion, and system reduced-motion handling.');
console.log('Dependency install, TypeScript/tests, CNG/native builds, device feel, haptic hardware behavior, reduced-motion device QA, and gesture interruption QA remain deferred evidence.');
