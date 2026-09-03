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

async function fetchInitialHtml(pathname) {
  const url = `${baseUrl}${pathname === '/' ? '/' : pathname}`;
  const response = await fetch(url, {
    redirect: 'follow',
    headers: { 'user-agent': 'fitmacros-public-content-validator/1.0' },
  });
  const html = await response.text();
  assert(response.ok, `${url} returned HTTP ${response.status}.`);
  assert(html.includes('data-prerender-shell="true"'), `${url} did not return the crawler-readable prerender shell in initial HTML.`);
  assert(!html.includes('<div id="root"></div>'), `${url} returned an empty application root in initial HTML.`);
  return { url, html };
}

async function fetchProtectedSpaShell(pathname) {
  const url = `${baseUrl}${pathname}`;
  const response = await fetch(url, {
    redirect: 'follow',
    headers: { 'user-agent': 'fitmacros-public-content-validator/1.0' },
  });
  const html = await response.text();
  assert(response.ok, `${url} returned HTTP ${response.status}.`);
  assert(!html.includes('data-prerender-shell="true"'), `${url} must not receive public prerender content.`);
  assert(html.includes('<div id="root"></div>'), `${url} must receive the clean React SPA shell in initial HTML.`);
  return { url, html };
}

async function validateProductionContent() {
  const homeRoute = INDEXABLE_PUBLIC_ROUTES.find((route) => route.path === '/');
  const home = await fetchInitialHtml('/');
  const homeText = stripHtmlToText(home.html);
  assert(homeRoute, 'Homepage route metadata is missing.');
  assert(home.html.includes('data-route="/"'), `${home.url} returned the wrong prerender route marker.`);
  assert(homeText.includes(homeRoute.title.replace(/ - fitmacros$/i, '')), `${home.url} initial HTML is missing the homepage heading.`);
  await fetchProtectedSpaShell('/today');

  const hub = await fetchInitialHtml('/articles');
  const hubText = stripHtmlToText(hub.html);
  assert(hubText.includes('Articles'), `${hub.url} initial HTML is missing the Articles heading.`);
  for (const article of articleRegistry) {
    assert(hub.html.includes(`href="${getArticlePath(article.slug)}"`), `${hub.url} does not expose ${article.slug} as a normal article link.`);
  }

  for (const article of articleRegistry) {
    const pathname = getArticlePath(article.slug);
    const { url, html } = await fetchInitialHtml(pathname);
    const text = stripHtmlToText(html);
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
