#!/usr/bin/env node
import { articleRegistry, getArticlePath } from '../src/features/public/articles/articleRegistry.js';
import { INDEXABLE_PUBLIC_ROUTES, SITE_ORIGIN } from '../src/legacy-app/seo/routeManifest.js';
import {
  extractCanonicalHrefs,
  extractJsonLdDocuments,
  getStructuredDataNodes,
  stripHtmlToText,
  validateHeadingOutline,
} from './lib/public-content-html.mjs';

const baseUrl = String(process.env.FITMACROS_PUBLIC_CONTENT_BASE_URL || SITE_ORIGIN).replace(/\/+$/, '');
const parsedBaseUrl = new URL(baseUrl);
if (parsedBaseUrl.protocol !== 'https:' && !['localhost', '127.0.0.1', '::1'].includes(parsedBaseUrl.hostname)) {
  throw new Error('FITMACROS_PUBLIC_CONTENT_BASE_URL must use HTTPS unless it targets localhost.');
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function fetchHtml(pathname) {
  const url = `${baseUrl}${pathname === '/' ? '/' : pathname}`;
  const response = await fetch(url, {
    redirect: 'follow',
    headers: { 'user-agent': 'fitmacros-public-content-validator/2.0' },
  });
  const html = await response.text();
  assert(response.ok, `${url} returned HTTP ${response.status}.`);
  assert(/<html\b/i.test(html), `${url} did not return HTML.`);
  return { url, response, html };
}

async function fetchPublicStaticHtml(pathname) {
  const result = await fetchHtml(pathname);
  const text = stripHtmlToText(result.html);
  assert(/<main\b/i.test(result.html), `${result.url} initial HTML is missing a main content region.`);
  assert(text.length >= 80, `${result.url} initial HTML does not contain enough crawler-readable content.`);
  return { ...result, text };
}

async function validateProtectedNoindex(pathname) {
  const { url, response, html } = await fetchHtml(pathname);
  const xRobots = String(response.headers.get('x-robots-tag') || '').toLowerCase();
  const hasMetaNoindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html)
    || /<meta[^>]+content=["'][^"']*noindex[^"']*["'][^>]+name=["']robots["']/i.test(html);
  assert(xRobots.includes('noindex') || hasMetaNoindex, `${url} must remain noindex.`);
}

async function validateProductionContent() {
  const homeRoute = INDEXABLE_PUBLIC_ROUTES.find((route) => route.path === '/');
  const home = await fetchPublicStaticHtml('/');
  assert(homeRoute, 'Homepage route metadata is missing.');
  assert(home.text.includes(homeRoute.title.replace(/ - fitmacros$/i, '')), `${home.url} initial HTML is missing the homepage heading.`);
  await validateProtectedNoindex('/today');

  const hub = await fetchPublicStaticHtml('/articles');
  assert(hub.text.includes('Articles'), `${hub.url} initial HTML is missing the Articles heading.`);
  for (const article of articleRegistry) {
    assert(hub.html.includes(`href="${getArticlePath(article.slug)}"`), `${hub.url} does not expose ${article.slug} as a normal article link.`);
  }

  for (const article of articleRegistry) {
    const pathname = getArticlePath(article.slug);
    const { url, html, text } = await fetchPublicStaticHtml(pathname);
    const canonicalHrefs = extractCanonicalHrefs(html);
    const jsonLdDocuments = extractJsonLdDocuments(html);
    const articleSchemas = jsonLdDocuments
      .filter((document) => !document.error)
      .flatMap((document) => getStructuredDataNodes(document.data))
      .filter((node) => node?.['@type'] === 'Article');

    assert(canonicalHrefs.length === 1, `${url} must expose exactly one canonical link.`);
    assert(canonicalHrefs[0] === `${SITE_ORIGIN}${pathname}`, `${url} canonical does not match the fitmacros production canonical.`);
    assert(jsonLdDocuments.length === 1 && !jsonLdDocuments[0].error, `${url} must expose exactly one valid JSON-LD document.`);
    assert(articleSchemas.length === 1, `${url} must expose exactly one Article schema node.`);
    assert(articleSchemas[0].headline === article.title, `${url} Article schema headline does not match the visible article title.`);
    assert(articleSchemas[0].url === `${SITE_ORIGIN}${pathname}`, `${url} Article schema URL does not match the canonical article URL.`);
    assert(text.includes(article.title), `${url} initial HTML is missing the article title.`);
    assert(text.includes(article.excerpt), `${url} initial HTML is missing the article excerpt.`);
    assert(text.includes(article.introduction[0]), `${url} initial HTML is missing the article introduction.`);
    assert(text.includes(article.sections[0].heading), `${url} initial HTML is missing the first substantive section heading.`);
    const firstParagraph = article.sections[0].paragraphs?.[0] || article.sections[0].body || '';
    assert(firstParagraph && text.includes(firstParagraph), `${url} initial HTML is missing substantive article body text.`);
    const headingFailures = validateHeadingOutline(html);
    assert(headingFailures.length === 0, `${url} has invalid heading structure: ${headingFailures.join(' ')}`);
  }

  console.log(`Public content production validation passed for ${articleRegistry.length} articles at ${baseUrl}.`);
}

try {
  await validateProductionContent();
} catch (error) {
  console.error(`Public content production validation failed: ${error.message}`);
  process.exit(1);
}
