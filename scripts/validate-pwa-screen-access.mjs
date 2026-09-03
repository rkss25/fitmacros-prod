import fs from 'node:fs';
import path from 'node:path';

import {
  AUTHENTICATED_MORE_PATH_BY_SCREEN,
  isBlockedAuthenticatedMoreScreen,
} from '../src/legacy-app/authenticatedMoreScreenAccess.js';
import { isBlockedPwaScreen } from '../src/lib/pwa/pwaRouteGate.js';

const root = process.cwd();

function fail(message) {
  throw new Error(message);
}

function assert(condition, message) {
  if (!condition) fail(message);
}

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

const moreOverlaySource = read('src/features/more/MoreOverlay.jsx');
const moreContextSource = read('src/legacy-app/moreContextScreens.jsx');
const routeResolutionSource = read('src/lib/hooks/useRouteResolution.js');

for (const label of ['COMPANY', 'Home', 'About', 'Features', 'Pricing', 'Articles', 'Roadmap', 'Careers']) {
  assert(
    !moreOverlaySource.includes(`label="${label}"`) && !moreOverlaySource.includes(`>${label}<`),
    `MoreOverlay must not render authenticated marketing row or section: ${label}`
  );
}

for (const importName of [
  'LandingScreen',
  'AboutScreen',
  'FeaturesScreen',
  'PricingScreen',
  'ArticlesScreen',
  'ArticleDetailScreen',
  'RoadmapScreen',
]) {
  assert(
    !moreContextSource.includes(importName),
    `moreContextScreens must not import authenticated marketing screen: ${importName}`
  );
}

for (const screenKey of ['home', 'about', 'features', 'pricing', 'articles', 'roadmap', 'careers', 'article:some-slug']) {
  assert(
    isBlockedAuthenticatedMoreScreen(screenKey),
    `Authenticated More helper must block ${screenKey}`
  );
  assert(isBlockedPwaScreen(screenKey), `PWA route helper must block ${screenKey}`);
}

for (const screenKey of [
  'contact',
  'support',
  'feedback',
  'cookies',
  'faq',
  'troubleshooting',
  'delete-account',
  'status',
  'terms',
  'privacy',
]) {
  assert(
    AUTHENTICATED_MORE_PATH_BY_SCREEN[screenKey],
    `Authenticated More path map must preserve ${screenKey}`
  );
  assert(!isBlockedPwaScreen(screenKey), `PWA route helper must allow ${screenKey}`);
}

assert(
  routeResolutionSource.includes('useRuntimeStore.getState().isPwaContext'),
  'useRouteResolution must read boot-time PWA context from runtimeStore.'
);
assert(
  routeResolutionSource.includes("syncBrowserLocation('/login'"),
  'useRouteResolution must redirect blocked PWA/native guests to /login.'
);

console.log('PWA screen access validation passed.');
