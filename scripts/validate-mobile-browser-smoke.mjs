#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const checks = [];

function read(relativePath) {
  return readFileSync(resolve(root, relativePath), 'utf8');
}

function assert(condition, message) {
  checks.push({ ok: Boolean(condition), message });
}

function includes(file, fragment, message = `${file} contains ${fragment}`) {
  assert(read(file).includes(fragment), message);
}

const packageJson = JSON.parse(read('package.json'));
assert(packageJson.scripts?.['test:mobile'], 'package.json exposes test:mobile');
assert(packageJson.scripts?.['mobile:validate']?.includes('validate-mobile-browser-smoke.mjs'), 'package.json exposes mobile:validate');
assert(packageJson.scripts?.['overlay:validate'] === 'node ./scripts/validate-overlay-sheet-contract.mjs', 'package.json exposes overlay:validate');

assert(existsSync(resolve(root, 'src/components/layout/MobileBrowserSmoke.test.jsx')), 'mobile browser shell smoke test exists');
assert(existsSync(resolve(root, 'src/components/ui/BottomComposer.mobileSmoke.test.jsx')), 'mobile composer smoke test exists');

for (const viewport of ['390x844', '430x932', '768x1024', '1024x768']) {
  includes('src/components/layout/MobileBrowserSmoke.test.jsx', viewport, `mobile shell smoke covers ${viewport}`);
}

for (const route of ['/today', '/quick-log', '/meals', '/history', '/insights']) {
  includes('src/components/layout/MobileBrowserSmoke.test.jsx', route, `mobile shell smoke documents route ${route}`);
}

includes('src/features/protected/universal/AuthenticatedWebShell.web.tsx', 'ExpoProtectedNavigationProvider', 'authenticated web shell is Expo Router owned');
includes('src/components/layout/BottomNav.module.css', 'position: fixed;', 'BottomNav remains fixed');
includes('src/components/layout/BottomNav.module.css', 'bottom: 0;', 'BottomNav remains bottom anchored');
includes('src/components/layout/BottomNav.module.css', 'var(--bottom-nav-visual-bottom-inset)', 'BottomNav uses shared visual inset token');
assert(!read('src/components/layout/BottomNav.module.css').includes('.shell::before'), 'BottomNav must not restore the removed fade/scrim');
includes('src/components/layout/ContentFrame.module.css', 'overflow-x: hidden;', 'ContentFrame prevents horizontal overflow');
includes('src/components/layout/ContentFrame.module.css', 'var(--bottom-nav-effective-height', 'ContentFrame keeps physical bottom scroll padding above nav');
assert(!read('src/components/layout/ContentFrame.module.css').includes('mask-image'), 'ContentFrame must not restore the removed bottom-nav fade mask');
includes('src/components/layout/TopNav.module.css', 'position: sticky;', 'TopNav remains sticky inside ContentFrame');
includes('src/components/ui/BottomComposer.module.css', 'height: var(--bottom-composer-stable-viewport-height', 'web BottomComposer uses stable browser viewport height');
includes('src/components/ui/BottomComposer.module.css', 'var(--bottom-composer-sheet-safe-bottom', 'web BottomComposer respects shared bottom safe-area');
includes('src/components/layout/TopNav.module.css', "data-virtual-keyboard-open='true'", 'TopNav hides during browser virtual-keyboard sessions');
includes('src/components/layout/BottomNav.module.css', "data-bottom-composer-open='true'", 'BottomNav hides behind shared web bottom composers');
assert(!read('src/components/layout/TopNav.module.css').includes('data-native-keyboard-open'), 'Web TopNav must not depend on retired Capacitor native keyboard attributes');
assert(!read('src/components/layout/BottomNav.module.css').includes('data-native-keyboard-open'), 'Web BottomNav must not depend on retired Capacitor native keyboard attributes');

const rootLayout = read('src/app/_layout.tsx');
assert(rootLayout.includes('SafeAreaProvider'), 'Expo root owns native safe areas through react-native-safe-area-context');
assert(!rootLayout.includes('Capacitor'), 'Expo root must not reference Capacitor');

const doc = read('docs/updates/mobile/pwa-installability-and-offline-shell.md');
for (const phrase of ['Mobile shell', '390x844', '430x932', '768x1024']) {
  assert(doc.includes(phrase), `Current PWA doc records ${phrase}`);
}

const failures = checks.filter((check) => !check.ok);
if (failures.length) {
  console.error('Mobile/browser smoke validation failed:');
  for (const failure of failures) console.error(`- ${failure.message}`);
  process.exit(1);
}

console.log(`Mobile/browser smoke validation passed (${checks.length} checks).`);
