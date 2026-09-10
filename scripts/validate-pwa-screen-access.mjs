import fs from 'node:fs';
import path from 'node:path';

import {
  AUTHENTICATED_MORE_PATH_BY_SCREEN,
  isBlockedAuthenticatedMoreScreen,
} from '../src/navigation/protected/authenticatedMoreRoutes.js';
import { isBlockedPwaScreen } from '../src/lib/pwa/pwaRouteGate.js';

const root = process.cwd();
function assert(condition, message) {
  if (!condition) throw new Error(message);
}
function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

const moreOverlaySource = read('src/features/more/MoreOverlay.jsx');
const protectedNavigationSource = read('src/navigation/protected/ExpoProtectedNavigationProvider.web.tsx');

for (const label of ['COMPANY', 'Home', 'About', 'Features', 'Pricing', 'Articles', 'Roadmap', 'Careers']) {
  assert(
    !moreOverlaySource.includes(`label=\"${label}\"`) && !moreOverlaySource.includes(`>${label}<`),
    `MoreOverlay must not render authenticated marketing row or section: ${label}`
  );
}

for (const screenKey of ['home', 'about', 'features', 'pricing', 'articles', 'roadmap', 'careers', 'article:some-slug']) {
  assert(isBlockedAuthenticatedMoreScreen(screenKey), `Authenticated More helper must block ${screenKey}`);
  assert(isBlockedPwaScreen(screenKey), `PWA route helper must block ${screenKey}`);
}

for (const screenKey of [
  'contact', 'support', 'feedback', 'cookies', 'faq', 'troubleshooting',
  'delete-account', 'status', 'terms', 'privacy', 'install-app',
]) {
  assert(AUTHENTICATED_MORE_PATH_BY_SCREEN[screenKey], `Authenticated More path map must preserve ${screenKey}`);
  assert(!isBlockedPwaScreen(screenKey), `PWA route helper must allow ${screenKey}`);
}

assert(protectedNavigationSource.includes('router.push'), 'Expo protected navigation must own authenticated route transitions.');
assert(protectedNavigationSource.includes('AUTHENTICATED_MORE_PATH_BY_SCREEN'), 'Expo protected navigation must route authenticated More destinations through canonical paths.');
assert(!protectedNavigationSource.includes('setActiveTab'), 'Expo protected navigation must not write legacy tab state.');
assert(!fs.existsSync(path.join(root, 'src/legacy-app')), 'Forward Expo repository must not retain src/legacy-app.');

console.log('PWA screen access validation passed for Expo Router ownership.');
