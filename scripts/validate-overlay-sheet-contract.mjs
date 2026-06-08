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

assert(existsSync(resolve(root, 'src/components/ui/overlays/DialogOverlay.jsx')), 'DialogOverlay shared primitive exists');
assert(existsSync(resolve(root, 'src/components/ui/overlays/SheetOverlay.jsx')), 'SheetOverlay shared primitive exists');
assert(existsSync(resolve(root, 'src/lib/hooks/useOverlayScrollLock.js')), 'shared overlay scroll lock hook exists');
assert(existsSync(resolve(root, 'docs/dev-rule/pwa-installability-and-offline-shell.md')), 'current PWA implementation doc exists');

includes('src/components/ui/overlays/DialogOverlay.jsx', 'useOverlayScrollLock(Boolean(open && lockBodyScroll))', 'DialogOverlay uses shared scroll lock hook');
includes('src/components/ui/BottomComposer.jsx', 'useOverlayScrollLock(open)', 'BottomComposer uses shared scroll lock hook');
includes('src/lib/hooks/useOverlayScrollLock.js', 'activeOverlayScrollLocks', 'shared scroll lock is reference counted for nested overlays');
includes('src/lib/hooks/useOverlayScrollLock.js', "body.style.touchAction = 'none'", 'shared scroll lock prevents touch-scroll leakage');
includes('src/lib/hooks/useOverlayScrollLock.js', "documentElement.style.overscrollBehavior = 'none'", 'shared scroll lock clamps root overscroll');
includes('src/components/ui/BottomComposer.module.css', 'var(--bottom-composer-stable-viewport-height', 'BottomComposer keeps stable viewport height contract');
includes('src/components/ui/BottomComposer.module.css', 'var(--bottom-composer-sheet-safe-bottom', 'BottomComposer keeps safe-area bottom contract');
includes('src/components/ui/BottomComposer.jsx', 'data-bottom-composer-open', 'BottomComposer keeps shared open-state root attribute');
includes('src/components/ui/BottomComposer.jsx', 'visualViewport', 'BottomComposer observes visual viewport for keyboard/focus corrections');
includes('src/components/ui/BottomComposer.jsx', 'FOCUSABLE_COMPOSER_FIELD_SELECTOR', 'BottomComposer keeps focused-field visibility guard');
includes('src/components/ui/overlays/DialogOverlay.jsx', 'useFocusTrap', 'DialogOverlay keeps optional shared focus trap support');
includes('src/components/ui/overlays/DialogOverlay.jsx', 'closeOnEscape', 'DialogOverlay keeps escape close option');
includes('src/components/ui/overlays/DialogOverlay.jsx', 'closeOnBackdrop', 'DialogOverlay keeps backdrop close option');

for (const [file, primitive] of [
  ['src/components/premium/GoPremiumModal.jsx', 'DialogOverlay'],
  ['src/components/ui/CustomRangeModal.jsx', 'DialogOverlay'],
  ['src/features/more/MoreOverlay.jsx', 'DialogOverlay'],
  ['src/features/projection/components/ProjectionDetailedReportOverlay.jsx', 'DialogOverlay'],
  ['src/components/ui/BottomComposer.jsx', 'SheetOverlay'],
]) {
  includes(file, primitive, `${file} uses shared ${primitive}`);
}

const doc = read('docs/dev-rule/pwa-installability-and-offline-shell.md');
for (const phrase of [
  'Shared overlay/sheet behavior',
  'DialogOverlay',
  'SheetOverlay',
  'BottomComposer',
  'useOverlayScrollLock',
  'safe-area',
  'keyboard',
  'focus trap',
  'No screen-specific PWA safe-area hacks',
]) {
  assert(doc.includes(phrase), `Current PWA doc records ${phrase}`);
}

const failures = checks.filter((check) => !check.ok);

if (failures.length) {
  console.error('Overlay/sheet contract validation failed:');
  for (const failure of failures) {
    console.error(`- ${failure.message}`);
  }
  process.exit(1);
}

console.log(`Overlay/sheet contract validation passed (${checks.length} checks).`);
