import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const fail = (message) => failures.push(message);

async function validatePublicFolderReadability() {
  const source = path.join(root, 'public');
  let fileCount = 0;
  let totalBytes = 0;

  async function walk(directory, relativeDirectory = '') {
    const entries = await fs.promises.readdir(directory, { withFileTypes: true });
    entries.sort((left, right) => left.name.localeCompare(right.name));

    for (const entry of entries) {
      const relativePath = path.join(relativeDirectory, entry.name);
      const absolutePath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        await walk(absolutePath, relativePath);
        continue;
      }

      if (!entry.isFile()) {
        fail(`Unsupported public asset entry type: public/${relativePath}`);
        continue;
      }

      const handle = await fs.promises.open(absolutePath, 'r');
      try {
        const stat = await handle.stat();
        if (!stat.isFile()) {
          fail(`Public asset changed type during validation: public/${relativePath}`);
          continue;
        }
        if (stat.size <= 0) {
          fail(`Public asset is empty: public/${relativePath}`);
          continue;
        }

        const buffer = Buffer.allocUnsafe(1);
        const { bytesRead } = await handle.read(buffer, 0, 1, 0);
        if (bytesRead !== 1) {
          fail(`Public asset could not be read: public/${relativePath}`);
          continue;
        }

        fileCount += 1;
        totalBytes += stat.size;
      } finally {
        await handle.close();
      }
    }
  }

  try {
    await walk(source);
  } catch (error) {
    const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : 'unknown';
    const message = error instanceof Error ? error.message : String(error);
    fail(`Public folder filesystem-readability probe failed (${code}): ${message}`);
  }

  return { fileCount, totalBytes };
}

const requiredRootAssets = [
  'public/manifest.webmanifest',
  'public/sw.js',
  'public/offline.html',
  'public/robots.txt',
  'public/sitemap.xml',
  'public/ads.txt',
  'public/brand/fitmacros-favicon.svg',
  'public/icons/apple-touch-icon.png',
  'public/icons/fitmacros-icon-192.png',
  'public/icons/fitmacros-icon-512.png',
  'public/icons/fitmacros-maskable-512.png',
];

for (const asset of requiredRootAssets) {
  if (!exists(asset)) fail(`Required public asset is missing: ${asset}`);
}

if (!exists('src/domain/foodIcons.js')) {
  fail('Missing canonical food icon registry: src/domain/foodIcons.js');
} else {
  const source = read('src/domain/foodIcons.js');
  const registryAssets = [...source.matchAll(/asset:\s*['"](\/food-icons\/[^'"]+\.webp)['"]/g)].map((match) => match[1]);
  const uniqueRegistryAssets = [...new Set(registryAssets)];

  if (!registryAssets.length) fail('No /food-icons/*.webp assets were found in the canonical food icon registry.');
  if (uniqueRegistryAssets.length !== registryAssets.length) fail('Duplicate asset paths exist in src/domain/foodIcons.js.');

  for (const asset of uniqueRegistryAssets) {
    const relativePath = `public${asset}`;
    if (!exists(relativePath)) {
      fail(`Food icon registry asset is missing from public/: ${relativePath}`);
      continue;
    }
    const stat = fs.statSync(path.join(root, relativePath));
    if (!stat.isFile() || stat.size <= 0) fail(`Food icon registry asset is empty or not a file: ${relativePath}`);
  }

  const foodIconDir = path.join(root, 'public', 'food-icons');
  if (!fs.existsSync(foodIconDir)) {
    fail('Missing public/food-icons directory.');
  } else {
    const diskAssets = fs.readdirSync(foodIconDir)
      .filter((name) => name.endsWith('.webp'))
      .map((name) => `/food-icons/${name}`)
      .sort();
    const registrySorted = [...uniqueRegistryAssets].sort();

    const missingFromRegistry = diskAssets.filter((asset) => !uniqueRegistryAssets.includes(asset));
    const missingFromDisk = registrySorted.filter((asset) => !diskAssets.includes(asset));

    for (const asset of missingFromRegistry) fail(`Unregistered food icon exists in public/: public${asset}`);
    for (const asset of missingFromDisk) fail(`Registered food icon is absent from public/: public${asset}`);

    if (!missingFromRegistry.length && !missingFromDisk.length && diskAssets.length !== registrySorted.length) {
      fail(`Food icon registry/public count mismatch (${registrySorted.length} registry vs ${diskAssets.length} files).`);
    }
  }
}

let publicFolderProbe = { fileCount: 0, totalBytes: 0 };
if (!failures.length) {
  publicFolderProbe = await validatePublicFolderReadability();
}

if (failures.length) {
  console.error(`Expo public asset integrity validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

const foodIconCount = exists('src/domain/foodIcons.js')
  ? [...read('src/domain/foodIcons.js').matchAll(/asset:\s*['"](\/food-icons\/[^'"]+\.webp)['"]/g)].length
  : 0;
console.log(`Expo public asset integrity validation passed (${foodIconCount} canonical food icons plus required root PWA/SEO assets; ${publicFolderProbe.fileCount} public files readable; Expo static export remains the production copy proof).`);
