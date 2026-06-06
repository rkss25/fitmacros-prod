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
assert(packageJson.scripts?.['mobile:validate']?.includes('validate-mobile-browser-smoke.mjs'), 'package.json exposes mobile:validate without new dependencies');
assert(packageJson.scripts?.['overlay:validate'] === 'node ./scripts/validate-overlay-sheet-contract.mjs', 'package.json exposes overlay:validate without new dependencies');
assert(!packageJson.dependencies?.['@playwright/test'] && !packageJson.devDependencies?.['@playwright/test'], 'M-PWA-05 does not add Playwright without explicit package approval');

assert(existsSync(resolve(root, 'src/components/layout/MobileBrowserSmoke.test.jsx')), 'mobile browser shell smoke test exists');
assert(existsSync(resolve(root, 'src/components/ui/BottomComposer.mobileSmoke.test.jsx')), 'mobile composer smoke test exists');

for (const viewport of ['390x844', '430x932', '768x1024', '1024x768']) {
  includes('src/components/layout/MobileBrowserSmoke.test.jsx', viewport, `mobile shell smoke covers ${viewport}`);
}

for (const route of ['/today', '/quick-log', '/meals', '/history', '/insights', '/more']) {
  includes('src/components/layout/MobileBrowserSmoke.test.jsx', route, `mobile shell smoke documents route ${route}`);
}

includes('src/components/layout/BottomNav.module.css', 'position: fixed;', 'BottomNav remains fixed');
includes('src/components/layout/BottomNav.module.css', 'bottom: 0;', 'BottomNav remains bottom anchored');
includes('src/components/layout/BottomNav.module.css', 'var(--bottom-nav-visual-bottom-inset)', 'BottomNav uses shared visual inset token');
includes('src/components/layout/BottomNav.module.css', '.shell::before', 'BottomNav keeps lower solid mask');
includes('src/components/layout/ContentFrame.module.css', 'overflow-x: hidden;', 'ContentFrame prevents horizontal overflow');
includes('src/components/layout/ContentFrame.module.css', 'var(--bottom-nav-effective-height', 'ContentFrame keeps bottom scroll padding above nav');
includes('src/components/layout/TopNav.module.css', 'position: sticky;', 'TopNav remains sticky inside ContentFrame');
includes('src/components/ui/BottomComposer.module.css', 'height: var(--bottom-composer-stable-viewport-height', 'BottomComposer uses stable mobile viewport height');
includes('src/components/ui/BottomComposer.module.css', 'var(--bottom-composer-sheet-safe-bottom', 'BottomComposer respects shared bottom safe-area');
includes('src/components/ui/ToastNotice.module.css', 'z-index', 'ToastNotice owns layering through CSS');
includes('src/components/system/AppCrashScreen.module.css', '100dvh', 'Runtime fallback/recovery uses dynamic viewport height');
includes('src/lib/hooks/useMobileViewportHardening.js', 'visualViewport', 'mobile viewport hardening observes visualViewport');

const doc = read('docs/dev-rule/mobile-pwa-browser-automation.md');
for (const phrase of [
  'M-PWA-05',
  'No package dependency was added',
  'Playwright/Lighthouse',
  '390x844',
  '430x932',
  '768x1024',
  'desktop narrow',
]) {
  assert(doc.includes(phrase), `M-PWA-05 doc records ${phrase}`);
}

const failures = checks.filter((check) => !check.ok);

if (failures.length) {
  console.error('Mobile/browser smoke validation failed:');
  for (const failure of failures) {
    console.error(`- ${failure.message}`);
  }
  process.exit(1);
}

console.log(`Mobile/browser smoke validation passed (${checks.length} checks).`);
