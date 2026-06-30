import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const repoRoot = path.resolve(path.dirname(__filename), '..');
const publicDir = path.join(repoRoot, 'public');

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function fileExists(relativePath) {
  try {
    const stat = await fs.stat(path.join(repoRoot, relativePath));
    return stat.isFile();
  } catch {
    return false;
  }
}

async function readPngDimensions(relativePath) {
  const fullPath = path.join(repoRoot, relativePath);
  const file = await fs.readFile(fullPath);
  const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

  assert(file.length >= 24, `${relativePath} must be a valid PNG file.`);

  for (let index = 0; index < pngSignature.length; index += 1) {
    assert(file[index] === pngSignature[index], `${relativePath} must have a valid PNG signature.`);
  }

  assert(file.toString('ascii', 12, 16) === 'IHDR', `${relativePath} must include a PNG IHDR chunk.`);

  return {
    width: file.readUInt32BE(16),
    height: file.readUInt32BE(20),
  };
}

async function assertPngDimensions(relativePath, expectedWidth, expectedHeight) {
  assert(await fileExists(relativePath), `${relativePath} must exist.`);

  const { width, height } = await readPngDimensions(relativePath);
  assert(
    width === expectedWidth && height === expectedHeight,
    `${relativePath} must be ${expectedWidth}x${expectedHeight}; found ${width}x${height}.`
  );
}

async function assertPngHasNoAlpha(relativePath) {
  const fullPath = path.join(repoRoot, relativePath);
  const file = await fs.readFile(fullPath);
  const colorType = file[25];

  assert(
    colorType !== 4 && colorType !== 6,
    `${relativePath} must be opaque with no alpha channel so iOS does not render a light icon border.`
  );
}

function assertHexColor(value, fieldName) {
  assert(/^#[0-9a-f]{6}$/i.test(value), `Manifest ${fieldName} must be a 6-digit hex color.`);
}

function hasManifestIcon(manifest, expectedIcon) {
  return manifest.icons.some((icon) => {
    const purpose = String(icon.purpose || '');

    return (
      icon.src === expectedIcon.src &&
      icon.sizes === expectedIcon.sizes &&
      icon.type === 'image/png' &&
      purpose.split(/\s+/).includes(expectedIcon.purpose)
    );
  });
}

function assertShortcut(shortcut, expectedName, expectedUrl) {
  assert(shortcut, `Manifest shortcut ${expectedName} must exist.`);
  assert(shortcut.name === expectedName, `Manifest shortcut name must be ${expectedName}.`);
  assert(shortcut.short_name === expectedName, `Manifest shortcut short_name must be ${expectedName}.`);
  assert(shortcut.description, `Manifest shortcut ${expectedName} must include a description.`);
  assert(shortcut.url === expectedUrl, `Manifest shortcut ${expectedName} must point to ${expectedUrl}.`);
  assert(Array.isArray(shortcut.icons) && shortcut.icons.length >= 1, `Manifest shortcut ${expectedName} must include an icon.`);
  assert(
    shortcut.icons.some(
      (icon) =>
        icon.src === '/icons/fitmacros-icon-192.png' && icon.sizes === '192x192' && icon.type === 'image/png'
    ),
    `Manifest shortcut ${expectedName} must use the 192x192 fitmacros icon.`
  );
}

const indexHtml = await fs.readFile(path.join(repoRoot, 'index.html'), 'utf8');
const manifest = JSON.parse(await fs.readFile(path.join(publicDir, 'manifest.webmanifest'), 'utf8'));

assert(indexHtml.includes('<link rel="manifest" href="/manifest.webmanifest"'), 'index.html must link public/manifest.webmanifest.');
assert(indexHtml.includes('name="theme-color"'), 'index.html must include theme-color metadata.');
assert(indexHtml.includes('media="(prefers-color-scheme: light)"'), 'index.html must include light theme-color metadata.');
assert(indexHtml.includes('apple-mobile-web-app-capable'), 'index.html must include iOS mobile web app metadata.');
assert(indexHtml.includes('apple-mobile-web-app-status-bar-style'), 'index.html must include iOS status bar metadata.');
assert(indexHtml.includes('apple-mobile-web-app-title" content="fitmacros"'), 'index.html Apple app title must be fitmacros.');
assert(indexHtml.includes('rel="apple-touch-icon"'), 'index.html must include apple-touch-icon.');
assert(indexHtml.includes('/icons/apple-touch-icon.png'), 'index.html must reference the apple touch icon.');

assert(manifest.id === '/', 'Manifest id must be /.');
assert(manifest.name === 'fitmacros', 'Manifest name must be fitmacros.');
assert(manifest.short_name === 'fitmacros', 'Manifest short_name must be fitmacros.');
assert(manifest.description, 'Manifest must include a description.');
assert(manifest.start_url === '/today?source=pwa', 'Manifest start_url must open the app dashboard through the PWA source marker.');
assert(manifest.scope === '/', 'Manifest scope must be /.');
assert(manifest.display === 'standalone', 'Manifest display must be standalone.');
assert(
  Array.isArray(manifest.display_override) && manifest.display_override.includes('standalone'),
  'Manifest display_override must preserve standalone display.'
);
assert(
  manifest.launch_handler?.client_mode === 'navigate-existing',
  'Manifest launch_handler must prefer navigating the existing installed PWA window for in-scope auth returns.'
);
assert(manifest.orientation === 'portrait-primary', 'Manifest orientation must be portrait-primary.');
assertHexColor(manifest.theme_color, 'theme_color');
assertHexColor(manifest.background_color, 'background_color');
assert(manifest.lang === 'en', 'Manifest lang must be en.');
assert(manifest.dir === 'ltr', 'Manifest dir must be ltr.');
assert(Array.isArray(manifest.categories) && manifest.categories.includes('health'), 'Manifest categories must include health.');
assert(Array.isArray(manifest.categories) && manifest.categories.includes('fitness'), 'Manifest categories must include fitness.');
assert(Array.isArray(manifest.icons) && manifest.icons.length >= 3, 'Manifest must include icon entries.');

const requiredManifestIcons = [
  {
    src: '/icons/fitmacros-icon-192.png',
    sizes: '192x192',
    purpose: 'any',
    relativePath: 'public/icons/fitmacros-icon-192.png',
    width: 192,
    height: 192,
  },
  {
    src: '/icons/fitmacros-icon-512.png',
    sizes: '512x512',
    purpose: 'any',
    relativePath: 'public/icons/fitmacros-icon-512.png',
    width: 512,
    height: 512,
  },
  {
    src: '/icons/fitmacros-maskable-512.png',
    sizes: '512x512',
    purpose: 'maskable',
    relativePath: 'public/icons/fitmacros-maskable-512.png',
    width: 512,
    height: 512,
  },
];

for (const icon of requiredManifestIcons) {
  assert(hasManifestIcon(manifest, icon), `Manifest must reference ${icon.src} as a ${icon.sizes} ${icon.purpose} PNG icon.`);
  await assertPngDimensions(icon.relativePath, icon.width, icon.height);
}

assert(await fileExists('public/icons/apple-touch-icon.png'), 'Apple touch icon must exist.');
await assertPngDimensions('public/icons/apple-touch-icon.png', 180, 180);
await assertPngHasNoAlpha('public/icons/apple-touch-icon.png');

assert(Array.isArray(manifest.shortcuts) && manifest.shortcuts.length >= 3, 'Manifest must include core route shortcuts.');
assertShortcut(
  manifest.shortcuts.find((shortcut) => shortcut.name === 'Today'),
  'Today',
  '/today?source=pwa_shortcut'
);
assertShortcut(
  manifest.shortcuts.find((shortcut) => shortcut.name === 'Quick Log'),
  'Quick Log',
  '/quick-log?source=pwa_shortcut'
);
assertShortcut(
  manifest.shortcuts.find((shortcut) => shortcut.name === 'Meals'),
  'Meals',
  '/meals?source=pwa_shortcut'
);

assert(await fileExists('public/sw.js'), 'Service worker source must exist at public/sw.js.');
assert(await fileExists('public/offline.html'), 'Offline fallback must exist at public/offline.html.');

const swSource = await fs.readFile(path.join(publicDir, 'sw.js'), 'utf8');
assert(swSource.includes('firestore.googleapis.com'), 'Service worker must keep Firestore network-only.');
assert(swSource.includes('identitytoolkit.googleapis.com'), 'Service worker must keep Firebase auth network-only.');
assert(swSource.includes('api.paddle.com'), 'Service worker must keep Paddle API network-only.');
assert(swSource.includes('offline.html'), 'Service worker must reference the offline fallback.');

const offlineSource = await fs.readFile(path.join(publicDir, 'offline.html'), 'utf8');
assert(
  offlineSource.includes('You are currently offline.'),
  'Offline fallback must use the approved offline recovery title.'
);
assert(
  offlineSource.includes('Nothing is queued while offline.'),
  'Offline fallback must not imply offline writes or queued food logging.'
);
assert(
  offlineSource.includes('min-height: 100dvh'),
  'Offline fallback must use dynamic viewport height so the card stays centered on installed mobile PWAs.'
);
assert(
  offlineSource.includes('env(safe-area-inset-top)') && offlineSource.includes('env(safe-area-inset-bottom)'),
  'Offline fallback must respect mobile safe-area insets.'
);
assert(
  !offlineSource.includes('id="offline-reload"') &&
    offlineSource.includes('setInterval') &&
    offlineSource.includes('probeConnection') &&
    offlineSource.includes("fetch(probeUrl.toString()") &&
    offlineSource.includes('fitmacros_recovery_reload') &&
    offlineSource.includes("source', 'offline_reconnect'") &&
    !offlineSource.includes('resetServiceWorkerShell') &&
    !offlineSource.includes('registration.unregister()') &&
    !offlineSource.includes('window.caches.delete'),
  'Offline fallback must auto-recover after reconnect with a network probe and without a manual reload button, service-worker unregister, or cache deletion.'
);

console.log('PWA asset validation passed.');
