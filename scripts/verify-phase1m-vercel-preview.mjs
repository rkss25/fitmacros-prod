#!/usr/bin/env node
import { articleRegistry } from '../src/features/public/articles/articleRegistry.js';

const baseArg = process.argv.slice(2).find((arg) => !arg.startsWith('--'));
if (!baseArg) {
  console.error('Usage: node ./scripts/verify-phase1m-vercel-preview.mjs https://<vercel-preview-host>');
  process.exit(2);
}

let baseUrl;
try {
  baseUrl = new URL(baseArg);
} catch {
  console.error('Preview URL must be a valid absolute http(s) URL.');
  process.exit(2);
}
if (!['http:', 'https:'].includes(baseUrl.protocol)) {
  console.error('Preview URL must use http or https.');
  process.exit(2);
}

const failures = [];
const timeoutMs = 15000;

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-zA-Z0-9#]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchPath(pathname) {
  const url = new URL(pathname, baseUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { redirect: 'follow', signal: controller.signal });
    const body = await response.text();
    return { response, body, url: url.toString() };
  } catch (error) {
    failures.push(`${pathname}: request failed (${error.message}).`);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function checkHtml(pathname, { noindex = false, protectedRoute = false, requirePublicContent = true } = {}) {
  const result = await fetchPath(pathname);
  if (!result) return;
  const { response, body } = result;
  assert(response.ok, `${pathname}: expected HTTP 2xx, received ${response.status}.`);
  assert(/<html\b/i.test(body), `${pathname}: response is not HTML.`);
  if (requirePublicContent) {
    assert(/<main\b/i.test(body), `${pathname}: public exported HTML must contain a main content region.`);
    assert(stripHtml(body).length >= 80, `${pathname}: public exported HTML does not contain enough meaningful pre-hydration text.`);
  }
  assert(/<title>[^<]+<\/title>/i.test(body), `${pathname}: missing document title.`);
  if (!noindex) {
    assert(/rel=["']canonical["']/i.test(body), `${pathname}: indexable route is missing a canonical link.`);
  }
  if (noindex) {
    const xRobots = String(response.headers.get('x-robots-tag') || '').toLowerCase();
    const hasMetaNoindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(body)
      || /<meta[^>]+content=["'][^"']*noindex[^"']*["'][^>]+name=["']robots["']/i.test(body);
    assert(xRobots.includes('noindex') || hasMetaNoindex, `${pathname}: expected noindex in response header or static metadata.`);
    if (protectedRoute && xRobots) {
      assert(xRobots.includes('nofollow') && xRobots.includes('noarchive'), `${pathname}: protected X-Robots-Tag must include nofollow and noarchive.`);
    }
  }
  const csp = String(response.headers.get('content-security-policy') || '');
  assert(Boolean(csp), `${pathname}: production-like preview is missing Content-Security-Policy.`);
}

const firstArticle = articleRegistry[0]?.slug;
await checkHtml('/');
await checkHtml('/contact');
if (firstArticle) await checkHtml(`/articles/${firstArticle}`);
await checkHtml('/login', { noindex: true, requirePublicContent: false });
await checkHtml('/today', { noindex: true, protectedRoute: true, requirePublicContent: false });

for (const [pathname, contentHint] of [
  ['/robots.txt', 'user-agent'],
  ['/sitemap.xml', '<urlset'],
  ['/manifest.webmanifest', 'fitmacros'],
  ['/sw.js', 'fitmacros-sw-'],
  ['/ads.txt', 'google.com'],
]) {
  const result = await fetchPath(pathname);
  if (!result) continue;
  assert(result.response.ok, `${pathname}: expected HTTP 2xx, received ${result.response.status}.`);
  assert(result.body.toLowerCase().includes(contentHint.toLowerCase()), `${pathname}: expected root asset content was not found.`);
}

const root = await fetchPath('/');
if (root) {
  const csp = String(root.response.headers.get('content-security-policy') || '');
  for (const provider of ['cdn.paddle.com', 'challenges.cloudflare.com', 'www.googletagmanager.com']) {
    assert(csp.includes(provider), `/: CSP is missing required web provider origin ${provider}.`);
  }
  assert(String(root.response.headers.get('x-content-type-options') || '').toLowerCase() === 'nosniff', '/: X-Content-Type-Options must remain nosniff.');
}

if (failures.length) {
  console.error(`Phase 1M Vercel preview smoke failed (${failures.length}):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Phase 1M Vercel web smoke passed for representative public, auth, protected, SEO/PWA and security-header surfaces.');
