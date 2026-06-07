import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

function assert(condition, message) {
  if (!condition) {
    console.error(`PWA install productization validation failed: ${message}`);
    process.exitCode = 1;
  }
}

const runtimeSource = read('src/lib/pwa/pwaRuntime.js');
const storeSource = read('src/lib/pwa/installPromptStore.js');
const hookSource = read('src/lib/hooks/usePwaInstallPrompt.js');
const moreSource = read('src/features/more/MoreOverlay.jsx');
const helpSource = read('src/features/more/PwaInstallHelpScreen.jsx');
const packageSource = read('package.json');

assert(runtimeSource.includes('readPwaInstallMeasurement'), 'PWA runtime must expose local install measurement state.');
assert(runtimeSource.includes('recordPwaInstallSurfaceShown'), 'PWA runtime must record install surface impressions locally.');
assert(runtimeSource.includes('recordPwaInstallOutcome'), 'PWA runtime must record install prompt outcomes locally.');
assert(storeSource.includes('beforeinstallprompt'), 'Install store must keep controlled native prompt capture.');
assert(storeSource.includes('recordPwaInstallOutcome'), 'Install store must record accepted/dismissed/error outcomes.');
assert(storeSource.includes('measurement: readPwaInstallMeasurement()'), 'Install prompt state must expose measurement for QA/debugging.');
assert(hookSource.includes('recordSurfaceShown'), 'Install hook must expose install surface recording.');
assert(moreSource.includes('recordPwaInstallSurfaceShown(\'more_menu_install_row\')'), 'More install row visibility must be measured locally.');
assert(moreSource.includes('more_menu_native_prompt'), 'Native install prompt action must be tied to the More install surface.');
assert(moreSource.includes('more_menu_manual_guidance'), 'Manual install guidance action must be tied to the More install surface when the native prompt is unavailable.');
assert(moreSource.includes('const installEntryVisible = !pwaInstalled'), 'More install entry must stay discoverable whenever the app is not already installed.');
assert(helpSource.includes('Add fitmacros to your home screen'), 'iOS install guidance must remain available and product-facing.');
assert(!packageSource.includes('playwright'), 'M-PWA-08 must not add browser automation dependencies.');
assert(!packageSource.includes('lighthouse'), 'M-PWA-08 must not add Lighthouse dependencies.');

if (!process.exitCode) {
  console.log('PWA install productization validation passed.');
}
