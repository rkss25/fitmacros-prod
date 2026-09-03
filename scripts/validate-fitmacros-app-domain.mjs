import fs from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();
const failures = [];

function read(relativePath) {
  return fs.readFileSync(path.join(repoRoot, relativePath), 'utf8');
}

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function includes(relativePath, needle, message) {
  assert(read(relativePath).includes(needle), message);
}

function notIncludes(relativePath, needle, message) {
  assert(!read(relativePath).includes(needle), message);
}

function listFiles(dir, output = []) {
  for (const entry of fs.readdirSync(path.join(repoRoot, dir), { withFileTypes: true })) {
    const relativePath = path.join(dir, entry.name).replaceAll('\\', '/');
    if (entry.isDirectory()) {
      if (['node_modules', 'dist', '.git'].includes(entry.name)) continue;
      listFiles(relativePath, output);
    } else {
      output.push(relativePath);
    }
  }
  return output;
}

const activeFilesToScan = [
  '.env',
  '.env.development',
  'functions/.env',
  'vercel.json',
  ...listFiles('src'),
  ...listFiles('functions'),
  ...listFiles('scripts').filter((file) => file !== 'scripts/validate-fitmacros-app-domain.mjs'),
  ...listFiles('public'),
].filter((file) => !file.includes('/node_modules/') && !file.endsWith('.png') && !file.endsWith('.jpg'));

for (const file of activeFilesToScan) {
  const content = read(file);
  assert(!content.includes('https://staging.fitmacros.app'), `${file} must not reference the retired staging URL.`);
  assert(!content.includes('staging.fitmacros.app'), `${file} must not reference the retired staging domain.`);
}

const functionsEnv = read('functions/.env');

includes('functions/.env', 'FITMACROS_APP_URL=https://fitmacros.app', 'Functions app URL must point to fitmacros.app.');
includes('functions/.env', 'PADDLE_ALLOWED_ORIGINS=https://fitmacros.app,https://www.fitmacros.app', 'Paddle allowed origins must use fitmacros.app and www.fitmacros.app only.');
includes('functions/.env', 'PUBLIC_SUBMISSION_ALLOWED_ORIGINS=https://fitmacros.app,https://www.fitmacros.app,capacitor://localhost,https://localhost,http://localhost', 'Public submissions must allow fitmacros.app, canonical www redirect companion, iOS Capacitor, Android HTTPS localhost, and compatible no-port HTTP localhost.');
includes('functions/.env', 'OBSERVABILITY_ALLOWED_ORIGINS=https://fitmacros.app,https://www.fitmacros.app,capacitor://localhost,https://localhost,http://localhost', 'Observability origins must allow fitmacros.app, canonical www redirect companion, iOS Capacitor, Android HTTPS localhost, and compatible no-port HTTP localhost.');
includes('functions/.env', 'TURNSTILE_ALLOWED_HOSTNAMES=fitmacros.app,www.fitmacros.app,localhost,127.0.0.1', 'Turnstile hostnames must align with the fitmacros.app Cloudflare widget and local development.');
includes('functions/.env', 'TURNSTILE_ALLOWED_HOSTNAME_SUFFIXES=', 'Turnstile hostname suffixes must stay empty after removing stale preview suffixes.');
notIncludes('functions/.env', 'webcontainer.io', 'Functions env must not keep stale webcontainer origin or hostname suffixes.');
notIncludes('functions/.env', 'capacitor://localhost,https://fitmacros.app', 'Native origins must not be ordered before canonical production origins in Functions env.');
assert(!/^PADDLE_ALLOWED_ORIGINS=.*capacitor:\/\/localhost/m.test(functionsEnv), 'Paddle allowed origins must stay web-only and must not include capacitor://localhost.');

includes('src/legacy-app/seo/routeManifest.js', "export const SITE_ORIGIN = 'https://fitmacros.app';", 'SEO canonical origin must be fitmacros.app.');
includes('index.html', '<link rel="canonical" href="https://fitmacros.app/" />', 'Root canonical URL must be fitmacros.app.');
includes('public/robots.txt', 'Sitemap: https://fitmacros.app/sitemap.xml', 'robots.txt sitemap URL must use fitmacros.app.');
includes('public/sitemap.xml', '<loc>https://fitmacros.app/</loc>', 'sitemap.xml must use fitmacros.app URLs.');
notIncludes('src/components/ui/GlobalFeedbackLayer.jsx', "hostname === 'staging.fitmacros.app'", 'Feedback QA helpers must not activate on retired staging domain.');
notIncludes('src/lib/ads/adsQaRuntime.js', "hostname === 'staging.fitmacros.app'", 'Ads QA helpers must not activate on retired staging domain.');
notIncludes('src/lib/observability/analytics.js', "hostname.startsWith('staging.')", 'GA debug mode must not be tied to staging hostnames after migration.');

includes('docs/updates/firebase/fitmacros-app-domain-migration.md', 'Primary domain: https://fitmacros.app', 'Domain migration doc must record fitmacros.app as primary.');
includes('docs/updates/firebase/fitmacros-app-domain-migration.md', 'staging.fitmacros.app removed from active configuration', 'Domain migration doc must record staging removal.');
includes('CHANGELOG.md', 'fitmacros.app production domain migration cleanup', 'CHANGELOG.md must record this domain migration cleanup.');

if (failures.length) {
  console.error('fitmacros.app domain migration validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('fitmacros.app domain migration validation passed.');
