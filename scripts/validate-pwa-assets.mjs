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

const indexHtml = await fs.readFile(path.join(repoRoot, 'index.html'), 'utf8');
const manifest = JSON.parse(await fs.readFile(path.join(publicDir, 'manifest.webmanifest'), 'utf8'));

assert(indexHtml.includes('<link rel="manifest" href="/manifest.webmanifest"'), 'index.html must link public/manifest.webmanifest.');
assert(indexHtml.includes('name="theme-color"'), 'index.html must include theme-color metadata.');
assert(indexHtml.includes('apple-mobile-web-app-capable'), 'index.html must include iOS mobile web app metadata.');
assert(indexHtml.includes('rel="apple-touch-icon"'), 'index.html must include apple-touch-icon.');

assert(manifest.name === 'fitmacros', 'Manifest name must be fitmacros.');
assert(manifest.short_name === 'fitmacros', 'Manifest short_name must be fitmacros.');
assert(manifest.start_url, 'Manifest must include start_url.');
assert(manifest.scope === '/', 'Manifest scope must be /.');
assert(manifest.display === 'standalone', 'Manifest display must be standalone.');
assert(manifest.theme_color, 'Manifest must include theme_color.');
assert(manifest.background_color, 'Manifest must include background_color.');
assert(Array.isArray(manifest.icons) && manifest.icons.length >= 3, 'Manifest must include icon entries.');

const requiredIcons = [
  '/icons/fitmacros-icon-192.png',
  '/icons/fitmacros-icon-512.png',
  '/icons/fitmacros-maskable-512.png',
];

for (const src of requiredIcons) {
  assert(manifest.icons.some((icon) => icon.src === src), `Manifest must reference ${src}.`);
  assert(await fileExists(path.join('public', src)), `${src} must exist.`);
}

assert(
  manifest.icons.some((icon) => String(icon.purpose || '').includes('maskable')),
  'Manifest must include a maskable icon.'
);
assert(await fileExists('public/icons/apple-touch-icon.png'), 'Apple touch icon must exist.');
assert(await fileExists('public/sw.js'), 'Service worker source must exist at public/sw.js.');
assert(await fileExists('public/offline.html'), 'Offline fallback must exist at public/offline.html.');
assert(indexHtml.includes('/icons/apple-touch-icon.png'), 'index.html must reference the apple touch icon.');

const swSource = await fs.readFile(path.join(publicDir, 'sw.js'), 'utf8');
assert(swSource.includes('firestore.googleapis.com'), 'Service worker must keep Firestore network-only.');
assert(swSource.includes('identitytoolkit.googleapis.com'), 'Service worker must keep Firebase auth network-only.');
assert(swSource.includes('api.stripe.com'), 'Service worker must keep Stripe network-only.');
assert(swSource.includes('offline.html'), 'Service worker must reference the offline fallback.');

console.log('PWA asset validation passed.');
