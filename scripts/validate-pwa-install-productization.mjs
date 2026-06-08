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
assert(moreSource.includes("recordPwaInstallSurfaceShown('more_menu_install_page')"), 'More Install App page navigation must be measured locally.');
assert(moreSource.includes('const installEntryVisible = true'), 'More Install App entry must remain stable instead of conditional on browser prompt state.');
assert(moreSource.includes('label="Install App"'), 'More menu install entry must be titled Install App.');
assert(helpSource.includes('PublicDocumentShell'), 'Install App page must use the shared public document shell.');
assert(!helpSource.includes('PwaInstallHelpScreen.module.css') && !helpSource.includes('Card from'), 'Install App page must not use More-specific card/module styling.');
assert(helpSource.includes('title="Install App"'), 'Install page title must be Install App.');
assert(!helpSource.includes('utility={action}'), 'Install App page must not render the More-context Back action.');
assert(helpSource.includes('App Store and Google Play'), 'Install page must mention App Store and Google Play availability.');
assert(helpSource.includes('The native iOS App Store version is coming soon'), 'Install page must clearly state App Store availability.');
assert(helpSource.includes('The native Android Google Play version is coming soon'), 'Install page must clearly state Google Play availability.');
assert(!packageSource.includes('playwright'), 'M-PWA-08 must not add browser automation dependencies.');
assert(!packageSource.includes('lighthouse'), 'M-PWA-08 must not add Lighthouse dependencies.');

if (!process.exitCode) {
  console.log('PWA install productization validation passed.');
}
