#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const failures = [];

function read(relativePath) {
  const absolutePath = resolve(root, relativePath);
  if (!existsSync(absolutePath)) {
    failures.push(`Missing file: ${relativePath}`);
    return '';
  }

  return readFileSync(absolutePath, 'utf8');
}

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function includes(file, fragment, message = `${file} must include ${fragment}`) {
  assert(read(file).includes(fragment), message);
}

function notIncludes(file, fragment, message = `${file} must not include ${fragment}`) {
  assert(!read(file).includes(fragment), message);
}

const packageJson = JSON.parse(read('package.json') || '{}');
const scripts = packageJson.scripts || {};


assert(
  packageJson.dependencies?.['@capacitor/keyboard'],
  'package.json must include @capacitor/keyboard for native keyboard integration.'
);
assert(
  existsSync(resolve(root, 'node_modules/@capacitor/keyboard')) || read('package-lock.json').includes('node_modules/@capacitor/keyboard'),
  'package-lock.json must lock @capacitor/keyboard for repeatable native installs.'
);

assert(
  scripts['native:phase3:validate'] === 'npm run native:phase2:validate && node ./scripts/validate-native-phase-03.mjs',
  'package.json must expose native:phase3:validate after Phase 2 validation.'
);


const capacitorConfig = JSON.parse(read('capacitor.config.json') || '{}');
assert(
  capacitorConfig.plugins?.Keyboard?.resize === 'native',
  'capacitor.config.json must configure Keyboard.resize as native.'
);
assert(
  capacitorConfig.plugins?.Keyboard?.resizeOnFullScreen === true,
  'capacitor.config.json must enable Keyboard.resizeOnFullScreen for Android fullscreen WebView resilience.'
);
assert(
  capacitorConfig.plugins?.Keyboard?.autoBackdropColor === 'dom',
  'capacitor.config.json must configure Keyboard.autoBackdropColor as dom for native iOS keyboard backdrop continuity.'
);

for (const requiredPath of [
  'src/lib/hooks/useMobileViewportHardening.js',
  'src/lib/native/capacitorKeyboardBridge.js',
  'src/lib/ui/mobileViewport.js',
  'src/lib/ui/mobileViewport.test.js',
  'src/components/layout/TopNav.module.css',
  'src/components/layout/BottomNav.module.css',
  'src/components/layout/PwaSafeArea.layout.test.js',
  'docs/updates/mobile/native-phase-3-ui-shell-hardening.md',
]) {
  assert(existsSync(resolve(root, requiredPath)), `Missing Phase 3 native shell file: ${requiredPath}`);
}

includes(
  'src/lib/ui/mobileViewport.js',
  "import { getIsCapacitorNativeContext } from '../pwa/isPwaContext';",
  'mobileViewport must reuse the shared Capacitor native detection helper.'
);
includes(
  'src/lib/ui/mobileViewport.js',
  'getIsCapacitorNativeContext(environment) || isLikelyTouchDevice(environment)',
  'mobile viewport hardening must run in Capacitor native sessions even if emulator touch hints are incomplete.'
);
includes(
  'src/lib/native/capacitorKeyboardBridge.js',
  "import { Keyboard, KeyboardResize, KeyboardStyle } from '@capacitor/keyboard';",
  'Phase 3C must use the official Capacitor Keyboard plugin instead of CSS-only keyboard guessing.'
);
includes(
  'src/lib/native/capacitorKeyboardBridge.js',
  'Keyboard.setResizeMode({ mode: config.resizeMode })',
  'Native keyboard bridge must set iOS resize mode through Capacitor Keyboard.'
);
includes(
  'src/lib/native/capacitorKeyboardBridge.js',
  'Keyboard.setAccessoryBarVisible({ isVisible: config.accessoryBarVisible })',
  'Native keyboard bridge must control the iOS accessory bar through Capacitor Keyboard.'
);
includes(
  'src/lib/native/capacitorKeyboardBridge.js',
  'Keyboard.addListener',
  'Native keyboard bridge must listen to Capacitor keyboard show/hide events.'
);
includes(
  'src/lib/native/capacitorKeyboardBridge.js',
  'Keyboard.show()',
  'Native keyboard bridge may request Android soft keyboard display through Capacitor Keyboard when a text input receives focus.'
);
includes(
  'src/lib/native/capacitorKeyboardBridge.js',
  'platform !== ANDROID_PLATFORM',
  'Native keyboard bridge must keep Keyboard.show() Android-only because the Capacitor API does not support show() on iOS.'
);
includes(
  'src/lib/hooks/useMobileViewportHardening.js',
  'addNativeKeyboardListeners',
  'mobile viewport hardening must consume Capacitor Keyboard native show/hide events.'
);
includes(
  'src/lib/hooks/useMobileViewportHardening.js',
  'configureNativeKeyboard();',
  'mobile viewport hardening must configure the native keyboard through Capacitor Keyboard.'
);
includes(
  'src/lib/hooks/useMobileViewportHardening.js',
  "const ROOT_NATIVE_KEYBOARD_OPEN_ATTRIBUTE = 'data-native-keyboard-open';",
  'mobile viewport hardening must publish native keyboard-open state from Capacitor Keyboard events.'
);

includes(
  'src/lib/hooks/useMobileViewportHardening.js',
  "const ROOT_CAPACITOR_NATIVE_ATTRIBUTE = 'data-capacitor-native';",
  'mobile viewport hardening must publish the Capacitor native root attribute.'
);
includes(
  'src/lib/hooks/useMobileViewportHardening.js',
  "const ROOT_NATIVE_PLATFORM_ATTRIBUTE = 'data-native-platform';",
  'mobile viewport hardening must publish the native platform root attribute.'
);
includes(
  'src/lib/hooks/useMobileViewportHardening.js',
  "const ROOT_NATIVE_INPUT_FOCUSED_ATTRIBUTE = 'data-native-input-focused';",
  'mobile viewport hardening may publish native focused-input state for diagnostics/recentering without hiding app chrome.'
);
includes(
  'src/lib/hooks/useMobileViewportHardening.js',
  'shouldUseVisualViewportKeyboardState',
  'mobile viewport hardening must gate visual-viewport keyboard state behind focused text input checks.'
);
includes(
  'src/lib/hooks/useMobileViewportHardening.js',
  "root.getAttribute(ROOT_CAPACITOR_NATIVE_ATTRIBUTE) === 'true'",
  'mobile viewport hardening must not treat native visualViewport-only changes as keyboard-open without Capacitor keyboard events.'
);
includes(
  'src/lib/hooks/useMobileViewportHardening.js',
  'isFocusableTextInput(document.activeElement)',
  'mobile viewport hardening must derive native focused-input state from shared focusable-field detection.'
);
includes(
  'src/lib/hooks/useMobileViewportHardening.js',
  'function setRootNativeViewportAttributes(root)',
  'mobile viewport hardening must own native root attributes in the shared hook.'
);
includes(
  'src/lib/hooks/useMobileViewportHardening.js',
  "root.setAttribute(ROOT_CAPACITOR_NATIVE_ATTRIBUTE, 'true');",
  'mobile viewport hardening must mark Capacitor native shell state on the root.'
);
includes(
  'src/lib/hooks/useMobileViewportHardening.js',
  'root.setAttribute(ROOT_NATIVE_PLATFORM_ATTRIBUTE, platform);',
  'mobile viewport hardening must expose ios/android/native platform state on the root.'
);
includes(
  'src/lib/hooks/useMobileViewportHardening.js',
  'resetRootNativeViewportAttributes(root);',
  'mobile viewport hardening must clean native root attributes on teardown.'
);

includes(
  'src/components/layout/TopNav.module.css',
  ":global(html[data-virtual-keyboard-open='true']) .header",
  'TopNav must hide from the shared native/mobile shell when the virtual keyboard is open.'
);
includes(
  'src/components/layout/TopNav.module.css',
  ":global(html[data-native-keyboard-open='true']) .header",
  'TopNav must hide from Capacitor Keyboard native show/hide events.'
);
notIncludes(
  'src/components/layout/TopNav.module.css',
  ":global(html[data-native-input-focused='true']) .header",
  'TopNav must not hide merely because a native text input has focus; wait for a real keyboard-open or composer-open state.'
);
includes(
  'src/components/layout/TopNav.module.css',
  ":global(html[data-bottom-composer-open='true']) .header",
  'TopNav must hide behind mobile bottom composers through the shared composer-open root attribute.'
);
includes(
  'src/components/layout/BottomNav.module.css',
  ":global(html[data-virtual-keyboard-open='true']) .shell",
  'BottomNav must hide from the shared native/mobile shell when the virtual keyboard is open.'
);
includes(
  'src/components/layout/BottomNav.module.css',
  ":global(html[data-native-keyboard-open='true']) .shell",
  'BottomNav must hide from Capacitor Keyboard native show/hide events.'
);
notIncludes(
  'src/components/layout/BottomNav.module.css',
  ":global(html[data-native-input-focused='true']) .shell",
  'BottomNav must not hide merely because a native text input has focus; wait for a real keyboard-open or composer-open state.'
);
includes(
  'src/components/layout/BottomNav.module.css',
  ":global(html[data-bottom-composer-open='true']) .shell",
  'BottomNav must hide behind mobile bottom composers through the shared composer-open root attribute.'
);
includes(
  'src/components/layout/BottomNav.module.css',
  'translateY(calc(100% + max(12px, var(--safe-area-bottom))))',
  'BottomNav must leave through the bottom safe area instead of snapping over the keyboard/composer.'
);

includes(
  'src/lib/ui/mobileViewport.test.js',
  'capacitorNative = false',
  'mobile viewport tests must include Capacitor native detection coverage.'
);
includes(
  'src/lib/ui/mobileViewport.test.js',
  'createEnvironment({ capacitorNative: true })',
  'mobile viewport tests must prove native sessions enable viewport hardening.'
);
includes(
  'src/components/layout/PwaSafeArea.layout.test.js',
  "data-capacitor-native",
  'PWA/native safe-area layout test must guard the native root attribute.'
);
includes(
  'src/components/layout/PwaSafeArea.layout.test.js',
  "data-native-platform",
  'PWA/native safe-area layout test must guard the native platform root attribute.'
);
includes(
  'src/components/layout/PwaSafeArea.layout.test.js',
  "data-native-keyboard-open",
  'PWA/native safe-area layout test must guard the native keyboard-open root state.'
);
includes(
  'src/components/layout/PwaSafeArea.layout.test.js',
  "data-native-input-focused",
  'PWA/native safe-area layout test must guard the native focused-input root state without using it as a chrome-hide trigger.'
);
includes(
  'src/components/layout/PwaSafeArea.layout.test.js',
  "data-virtual-keyboard-open='true'",
  'PWA/native safe-area layout test must guard keyboard-open chrome hiding.'
);
includes(
  'src/components/layout/PwaSafeArea.layout.test.js',
  "data-bottom-composer-open='true'",
  'PWA/native safe-area layout test must guard composer-open chrome hiding.'
);

const phaseThreeDoc = read('docs/updates/mobile/native-phase-3-ui-shell-hardening.md');
for (const phrase of [
  'Phase 3 native UI shell hardening is implemented',
  'No auth, billing, analytics, Firebase rules, simulator math, food logging, or profile data logic changed',
  'Blueberries image issue remains deferred',
  'native input focus is tracked but no longer hides app chrome by itself',
  'Native visualViewport-only changes are ignored for keyboard chrome hiding',
  'Capacitor Keyboard plugin is now the primary native keyboard integration',
  'Keyboard accessory bar is hidden on iPhone through the Capacitor Keyboard API',
  'Keyboard.show()',
  'Android-only',
  'native:phase3:validate',
]) {
  assert(phaseThreeDoc.includes(phrase), `Phase 3 doc must record: ${phrase}`);
}

assert(!read('src/components/layout/BottomNav.module.css').includes('backdrop-filter'), 'Phase 3 nav hiding must not add backdrop blur/filter behavior to the bottom nav.');

if (failures.length) {
  console.error('Native Phase 3 UI shell validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Native Phase 3 UI shell validation passed.');
