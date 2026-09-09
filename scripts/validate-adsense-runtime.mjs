import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { INDEXABLE_PUBLIC_ROUTES } from '../src/legacy-app/seo/routeManifest.js';
import { articleRegistry, getArticlePath } from '../src/features/public/articles/articleRegistry.js';
const root = process.cwd();
const failures = [];
function read(relativePath) { return readFileSync(join(root, relativePath), 'utf8'); }
function assert(condition, message) { if (!condition) failures.push(message); }
function contains(relativePath, expected, message) { assert(read(relativePath).includes(expected), `${relativePath}: ${message}`); }
assert(existsSync(join(root, 'public/ads.txt')), 'public/ads.txt must exist.');
contains('index.html', '<meta name="google-adsense-account" content="ca-pub-1133564146278621" />', 'must expose the official AdSense site-verification meta tag.');
assert(!read('index.html').includes('pagead/js/adsbygoogle.js'), 'index.html must not load the global AdSense runtime script during site review.');
if (existsSync(join(root, 'public/ads.txt'))) assert(read('public/ads.txt').trim() === 'google.com, pub-1133564146278621, DIRECT, f08c47fec0942fa0', 'public/ads.txt must contain the exact authorized seller line.');
contains('src/lib/config/adsConfig.js', 'liveAdsEnabled', 'must expose global live ads kill switch.');
contains('src/lib/config/adsConfig.js', "'fitmacros.app'", 'must allow canonical production host only.');
contains('src/lib/config/adsConfig.js', "'www.fitmacros.app'", 'must allow www production host only.');
contains('src/lib/config/adsConfig.js', 'blockNativeShell: true', 'must block native shells.');
contains('src/lib/config/adsConfig.js', 'VITE_ADSENSE_SLOT_DASHBOARD_MAIN', 'must centralize Today slot env key.');
contains('src/lib/config/adsConfig.js', 'VITE_ADSENSE_SLOT_HISTORY_MAIN', 'must centralize History slot env key.');
contains('src/lib/config/adsConfig.js', 'VITE_ADSENSE_SLOT_INSIGHTS_MAIN', 'must centralize Insights slot env key.');
contains('src/lib/config/adsConfig.js', 'VITE_ADSENSE_SLOT_QUICK_LOG_AFTER_STICKY', 'must centralize Quick Log slot env key.');
contains('src/lib/config/adsConfig.js', 'VITE_ADSENSE_SLOT_TEMPLATES_MAIN', 'must centralize Meals slot env key.');
assert(!read('src/lib/config/adsConfig.js').includes("adsenseSlotId: '8332511736'"), 'adsConfig.js must not reuse the old shared slot ID.');
assert(!read('src/lib/config/adsConfig.js').includes("readEnvValue(ADSENSE_PUBLISHER_ID_ENV_KEY, 'ca-pub-"), 'adsConfig.js must not use a hardcoded AdSense publisher fallback; VITE_ADSENSE_PUBLISHER_ID owns live publisher config.');
assert(existsSync(join(root, 'src/lib/ads/adRuntimeGuards.js')), 'central adRuntimeGuards.js must exist.');
contains('src/lib/ads/adRuntimeGuards.js', 'getIsCapacitorNativeContext', 'must use native shell runtime detection.');
contains('src/lib/ads/adRuntimeGuards.js', 'isPreviewDeploymentAdsRuntime', 'must block preview deployments.');
contains('src/lib/ads/adRuntimeGuards.js', 'isWebContainerAdsRuntime', 'must block WebContainer/StackBlitz hosts for live ads.');
contains('src/lib/ads/adRuntimeGuards.js', "['staging', 'fitmacros.app'].join('.')", 'must block staging without reintroducing hardcoded staging host strings into active source.');
contains('src/components/ads/AdSlot.jsx', 'getAdSenseRuntimeDecision', 'must use runtime guard before live rendering.');
contains('src/components/ads/AdSlot.jsx', 'canUseAdsQaControls', 'must keep QA bypass behind QA controls.');
contains('src/lib/ads/adsQaRuntime.js', 'getIsCapacitorNativeContext', 'must block QA ad placeholder controls in native shells.');
contains('src/lib/ads/adsQaRuntime.js', 'if (getIsCapacitorNativeContext(environment)) return false;', 'must return false for native-shell QA controls before dev-build fallback.');
contains('src/components/ads/AdSlot.jsx', '!placementKey || !hasMarketingConsent', 'must block no-consent render before script loading.');
contains('src/components/ads/AdSlot.jsx', 'adFreeGate.pending', 'must block while entitlement is pending.');
assert(!read('src/components/ads/AdSlot.jsx').includes('placeholderLayer'), 'AdSlot must not use production placeholder layer after live requests.');
assert(!read('src/components/ads/AdSlot.module.css').includes('placeholderLayer'), 'AdSlot CSS must not keep stale placeholder layer styles.');
for (const screen of ['src/features/dashboard/DashboardScreen.jsx','src/features/history/HistoryScreen.jsx','src/features/insights/InsightsScreen.jsx','src/features/quick-log/QuickLogScreen.jsx','src/features/templates/FoodLibraryScreen.jsx']) { const source = read(screen); assert(!source.includes('data-ad-client'), `${screen} must not hardcode data-ad-client.`); assert(!source.includes('data-ad-slot'), `${screen} must not hardcode data-ad-slot.`); assert(!source.includes('ca-pub-'), `${screen} must not hardcode publisher IDs.`); }
contains('src/lib/ads/adsQaRuntime.test.js', 'production hosts outside dev builds', 'must test production QA lockout.');
contains('src/lib/ads/adsQaRuntime.test.js', 'Capacitor native shells', 'must test native-shell QA placeholder lockout.');
contains('src/components/ads/AdSlot.test.jsx', 'ignores QA bypass state when QA controls are unavailable on production', 'must test production QA bypass lockout.');
contains('src/lib/ads/adRuntimeGuards.test.js', 'blocks localhost, WebContainer, preview, staging, and unknown hosts', 'must test blocked environments.');
contains('src/features/legal/PrivacyScreen.jsx', 'Google AdSense', 'privacy copy must disclose Google ads.');
contains('src/features/public/infoPages.js', 'Google AdSense', 'cookies copy must disclose Google ads.');
contains('docs/ads/adsense-phased-implementation.md', 'Rewarded or gamified ads', 'rollout docs must separate rewarded ads.');
contains('docs/dev-rule/development-session-rules.md', 'AdSense and ads safety guardrails', 'dev rules must protect future ads changes.');
const packageJson = JSON.parse(read('package.json'));
assert(existsSync(join(root, 'scripts/validate-public-content.mjs')), 'LVC-5 public content validator must exist.');
assert(existsSync(join(root, 'scripts/validate-public-content-production.mjs')), 'LVC-5 production crawler content validator must exist.');
assert(packageJson.scripts?.['content:validate'] === 'node ./scripts/validate-public-content.mjs --content-only', 'package.json must expose deployment-neutral public content validation for the Expo build.');
assert(packageJson.scripts?.['content:deployment:validate'] === 'node ./scripts/validate-public-content.mjs', 'package.json must expose an explicit deployment-aware public content check.');
assert(packageJson.scripts?.['content:production:validate'] === 'node ./scripts/validate-public-content-production.mjs', 'package.json must expose the LVC-5 production content check.');
assert(packageJson.scripts?.['web:build'] === 'node ./scripts/build-expo-web.mjs', 'web:build must own the production Expo web pipeline.');
contains('scripts/build-expo-web.mjs', "runNode('public content', ['./scripts/validate-public-content.mjs', '--content-only']);", 'production Expo web build must run deployment-neutral public content validation before export.');
const vercelConfig = JSON.parse(read('vercel.json'));
const vercelHeaders = vercelConfig.headers || [];
const adsTxtHeaderRule = vercelHeaders.find((entry) => entry.source === '/ads.txt');
assert(Boolean(adsTxtHeaderRule), 'vercel.json must define dedicated /ads.txt response headers.');
const adsTxtHeaders = Object.fromEntries((adsTxtHeaderRule?.headers || []).map((header) => [header.key.toLowerCase(), header.value]));
assert(adsTxtHeaders['content-type'] === 'text/plain; charset=utf-8', 'vercel.json must serve /ads.txt explicitly as UTF-8 plain text.');
assert(adsTxtHeaders['cache-control'] === 'public, max-age=0, must-revalidate', 'vercel.json must keep /ads.txt immediately revalidatable for crawler refreshes.');
assert(adsTxtHeaders['x-robots-tag'] === 'all', 'vercel.json must explicitly allow /ads.txt indexing/crawling.');
const robotsText = read('public/robots.txt');
assert(/User-agent:\s*\*/i.test(robotsText) && /Allow:\s*\//i.test(robotsText), 'public/robots.txt must allow general crawlers.');
assert(!/Disallow:\s*\/ads\.txt/i.test(robotsText), 'public/robots.txt must never block /ads.txt.');
const rewrites = vercelConfig.rewrites || [];
const expoProduction = vercelConfig.buildCommand === 'npm run web:build' && vercelConfig.outputDirectory === 'dist';
if (expoProduction) {
  assert(vercelConfig.cleanUrls === true, 'Expo production vercel.json must use clean URLs.');
  assert(!rewrites.some((rewrite) => rewrite.source === '/(.*)' || String(rewrite.destination || '').endsWith('.html')), 'Expo production vercel.json must not retain legacy HTML rewrites or SPA fallback.');
} else {
  const fallbackIndex = rewrites.findIndex((rewrite) => rewrite.source === '/(.*)' && rewrite.destination === '/index.html');
  assert(fallbackIndex >= 0, 'Legacy vercel.json must preserve the SPA fallback after static public rewrites.');
  const homeRewriteIndex = rewrites.findIndex((rewrite) => rewrite.source === '/' && rewrite.destination === '/home.html');
  assert(homeRewriteIndex >= 0, 'Legacy vercel.json must route / to the prerendered /home.html document.');
  assert(homeRewriteIndex < fallbackIndex, 'Homepage prerender rewrite must run before the SPA fallback.');
  contains('scripts/prerender-public-pages.mjs', "return path.join(distDir, 'home.html');", 'must keep homepage prerender content out of the SPA fallback index.html.');
  for (const route of INDEXABLE_PUBLIC_ROUTES.filter((candidate) => candidate.path !== '/')) {
    const rewriteIndex = rewrites.findIndex((rewrite) => rewrite.source === route.path && rewrite.destination === `${route.path}.html`);
    assert(rewriteIndex >= 0, `Legacy vercel.json must route ${route.path} to its prerendered HTML file.`);
    assert(rewriteIndex < fallbackIndex, `Legacy vercel.json must route ${route.path} before the SPA fallback.`);
  }
}
for (const article of articleRegistry) {
  const articlePath = getArticlePath(article.slug);
  assert(INDEXABLE_PUBLIC_ROUTES.some((route) => route.path === articlePath && route.article?.slug === article.slug), `${articlePath} must be an indexable article route.`);
  assert(read('public/sitemap.xml').includes(`https://fitmacros.app${articlePath}`), `${articlePath} must be present in the sitemap.`);
}
contains('src/features/public/ArticlesScreen.jsx', 'href={getArticlePath(article.slug)}', 'article cards must be crawler-followable links.');
contains('src/styles/globals.css', '.fm-articles-card:focus-visible', 'article links must preserve a visible keyboard focus treatment.');
assert(!read('src/features/public/ArticlesScreen.jsx').includes('<TapFeedbackButton'), 'article navigation must not be button-only.');
for (const publicFile of ['src/features/public/LandingScreen.jsx','src/features/public/FeaturesScreen.jsx','src/features/public/PricingScreen.jsx','src/features/public/ArticlesScreen.jsx','src/features/public/ArticleDetailScreen.jsx','src/features/public/AboutScreen.jsx','src/features/public/RoadmapScreen.jsx']) {
  assert(!read(publicFile).includes('<AdSlot'), `${publicFile} must remain free of public-page ad placements.`);
}
contains('docs/updates/adsense-site-review-status.md', 'site was not approved', 'site-review status must record the rejection and remediation state.');
if (failures.length > 0) { console.error('AdSense runtime validation failed:'); failures.forEach((failure) => console.error(`- ${failure}`)); process.exit(1); }
console.log('AdSense runtime validation passed.');
