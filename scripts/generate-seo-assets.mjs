import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  INDEXABLE_PUBLIC_ROUTES,
  NOINDEX_PUBLIC_ROUTES,
  PROTECTED_ROUTES,
  SITE_ORIGIN,
} from '../src/legacy-app/seo/routeManifest.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const publicDir = path.join(repoRoot, 'public');
const today = new Date().toISOString().slice(0, 10);

function buildRobotsTxt() {
  const lines = [
    'User-agent: *',
    'Allow: /',
    '',
    '# Resolver and utility routes',
    ...NOINDEX_PUBLIC_ROUTES.map((route) => `Disallow: ${route.path}`),
    '',
    '# Protected application routes',
    ...PROTECTED_ROUTES.map((route) => `Disallow: ${route.path}`),
    '',
    `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    '',
  ];

  return `${lines.join('\n')}`;
}

function buildSitemapXml() {
  const urls = INDEXABLE_PUBLIC_ROUTES.map(
    (route) => `  <url>\n    <loc>${route.canonicalUrl}</loc>\n    <lastmod>${route.lastModified || today}</lastmod>\n    <changefreq>${route.changefreq}</changefreq>\n    <priority>${route.priority}</priority>\n  </url>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

async function writeFile(relativePath, content) {
  const targetPath = path.join(publicDir, relativePath);
  await fs.writeFile(targetPath, content, 'utf8');
}

await fs.mkdir(publicDir, { recursive: true });
await writeFile('robots.txt', buildRobotsTxt());
await writeFile('sitemap.xml', buildSitemapXml());
