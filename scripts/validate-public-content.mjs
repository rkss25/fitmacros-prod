#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  INDEXABLE_PUBLIC_ROUTES,
  SITE_ORIGIN,
  seoRouteManifest,
} from '../src/legacy-app/seo/routeManifest.js';
import {
  articleRegistry,
  getArticlePath,
} from '../src/features/public/articles/articleRegistry.js';
import { getArticleMethodology } from '../src/features/public/articles/articleMethodology.js';
import { getArticlePillar } from '../src/features/public/articles/articlePillars.js';

const __filename = fileURLToPath(import.meta.url);
const repoRoot = path.resolve(path.dirname(__filename), '..');
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isRealIsoDate(value) {
  if (!ISO_DATE_PATTERN.test(String(value || ''))) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function duplicates(values = []) {
  const seen = new Set();
  const repeated = new Set();
  for (const value of values) {
    if (seen.has(value)) repeated.add(value);
    seen.add(value);
  }
  return [...repeated];
}

function countOccurrences(haystack = '', needle = '') {
  if (!needle) return 0;
  return String(haystack).split(needle).length - 1;
}

export function collectArticleContractFailures(article, articles = articleRegistry) {
  const failures = [];
  const fail = (message) => failures.push(message);
  const prefix = `Article ${article?.slug || '(missing slug)'}`;

  if (!isNonEmptyString(article?.slug)) fail(`${prefix} is missing slug.`);
  else if (!SLUG_PATTERN.test(article.slug)) fail(`${prefix} slug must use lowercase kebab-case.`);
  if (!isNonEmptyString(article?.title)) fail(`${prefix} is missing title.`);
  if (!isNonEmptyString(article?.excerpt)) fail(`${prefix} is missing excerpt.`);
  if (!isNonEmptyString(article?.category)) fail(`${prefix} is missing category.`);
  if (!isNonEmptyString(article?.readTime)) fail(`${prefix} is missing readTime.`);
  if (!isRealIsoDate(article?.publishedAt)) fail(`${prefix} is missing a valid publishedAt date.`);
  if (!isRealIsoDate(article?.updatedAt)) fail(`${prefix} is missing a valid updatedAt date.`);
  if (isRealIsoDate(article?.publishedAt) && isRealIsoDate(article?.updatedAt) && article.updatedAt < article.publishedAt) {
    fail(`${prefix} updatedAt cannot predate publishedAt.`);
  }
  if (!getArticleMethodology(article?.methodologyKey)) fail(`${prefix} references an unknown methodologyKey.`);
  if (!getArticlePillar(article?.pillarKey)) fail(`${prefix} references an unknown pillarKey.`);

  if (!Array.isArray(article?.sections) || article.sections.length === 0) {
    fail(`${prefix} must contain at least one content section.`);
  } else {
    const headings = article.sections.map((section) => section?.heading || '');
    for (const duplicateHeading of duplicates(headings)) {
      fail(`${prefix} contains duplicate section heading: ${duplicateHeading || '(empty)'}`);
    }

    article.sections.forEach((section, sectionIndex) => {
      const sectionPrefix = `${prefix} section ${sectionIndex + 1}`;
      if (!isNonEmptyString(section?.heading)) fail(`${sectionPrefix} is missing a heading.`);
      const paragraphs = Array.isArray(section?.paragraphs)
        ? section.paragraphs
        : (isNonEmptyString(section?.body) ? [section.body] : []);
      const bullets = Array.isArray(section?.bullets) ? section.bullets : [];
      if (paragraphs.length === 0 && bullets.length === 0) fail(`${sectionPrefix} is empty.`);
      paragraphs.forEach((paragraph, paragraphIndex) => {
        if (!isNonEmptyString(paragraph)) fail(`${sectionPrefix} paragraph ${paragraphIndex + 1} is empty.`);
      });
      bullets.forEach((bullet, bulletIndex) => {
        if (!isNonEmptyString(bullet)) fail(`${sectionPrefix} bullet ${bulletIndex + 1} is empty.`);
      });
    });
  }

  if (!Array.isArray(article?.sourceReferences)) {
    fail(`${prefix} must declare sourceReferences as an array.`);
  } else {
    const referenceIds = article.sourceReferences.map((reference) => reference?.id || '');
    for (const duplicateId of duplicates(referenceIds)) fail(`${prefix} repeats source reference id: ${duplicateId || '(missing)'}`);

    article.sourceReferences.forEach((reference, referenceIndex) => {
      const referencePrefix = `${prefix} source ${referenceIndex + 1}`;
      for (const field of ['id', 'title', 'publisher', 'year', 'url', 'supports']) {
        if (!isNonEmptyString(reference?.[field])) fail(`${referencePrefix} is missing ${field}.`);
      }
      try {
        const parsed = new URL(reference?.url || '');
        if (parsed.protocol !== 'https:') fail(`${referencePrefix} URL must use HTTPS: ${reference?.url || '(missing)'}`);
      } catch {
        fail(`${referencePrefix} has an invalid URL: ${reference?.url || '(missing)'}`);
      }
    });
  }

  if (!Array.isArray(article?.relatedSlugs)) {
    fail(`${prefix} must declare relatedSlugs as an array.`);
  } else {
    for (const duplicateSlug of duplicates(article.relatedSlugs)) fail(`${prefix} repeats related slug: ${duplicateSlug}`);
    if (article.relatedSlugs.includes(article.slug)) fail(`${prefix} cannot link to itself in relatedSlugs.`);
    article.relatedSlugs.forEach((relatedSlug) => {
      if (!isNonEmptyString(relatedSlug)) fail(`${prefix} contains an empty related slug.`);
      else if (!articles.some((candidate) => candidate?.slug === relatedSlug)) fail(`${prefix} has a broken related article reference: ${relatedSlug}`);
    });
  }

  return failures;
}

export function collectPublicContentValidationFailures({ root = repoRoot, deploymentChecks = true } = {}) {
  const failures = [];
  const fail = (message) => failures.push(message);
  const sitemapPath = path.join(root, 'public', 'sitemap.xml');
  const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
  const vercelConfig = deploymentChecks
    ? JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'))
    : null;
  const prerenderSource = deploymentChecks
    ? fs.readFileSync(path.join(root, 'scripts', 'prerender-public-pages.mjs'), 'utf8')
    : '';

  const slugs = articleRegistry.map((article) => article.slug);
  const titles = articleRegistry.map((article) => article.title);
  const canonicalUrls = INDEXABLE_PUBLIC_ROUTES.map((route) => route.canonicalUrl);

  for (const slug of duplicates(slugs)) fail(`Duplicate article slug: ${slug}`);
  for (const title of duplicates(titles)) fail(`Duplicate article title: ${title}`);
  for (const canonical of duplicates(canonicalUrls)) fail(`Duplicate canonical URL: ${canonical}`);

  let rewrites = [];
  let expoProduction = false;
  let fallbackIndex = -1;

  if (deploymentChecks) {
    if (!prerenderSource.includes('for (const route of INDEXABLE_PUBLIC_ROUTES)')) {
      fail('Public prerender pipeline must iterate INDEXABLE_PUBLIC_ROUTES so canonical article routes cannot be omitted from static generation.');
    }

    rewrites = Array.isArray(vercelConfig?.rewrites) ? vercelConfig.rewrites : [];
    expoProduction = vercelConfig?.buildCommand === 'npm run web:build' && vercelConfig?.outputDirectory === 'dist';
    fallbackIndex = rewrites.findIndex(
      (rewrite) => rewrite.source === '/(.*)' && rewrite.destination === '/index.html'
    );

    if (expoProduction) {
      if (vercelConfig.cleanUrls !== true) fail('Expo production vercel.json must keep cleanUrls enabled for exported static routes.');
      if (fallbackIndex >= 0) fail('Expo production vercel.json must not retain the legacy SPA fallback rewrite.');
      if (rewrites.some((rewrite) => String(rewrite.destination || '').endsWith('.html'))) {
        fail('Expo production vercel.json must not retain legacy explicit .html route rewrites.');
      }
    } else {
      if (fallbackIndex < 0) fail('Legacy vercel.json must preserve the SPA fallback after static public rewrites.');

      const homeRewriteIndex = rewrites.findIndex(
        (rewrite) => rewrite.source === '/' && rewrite.destination === '/home.html'
      );
      if (homeRewriteIndex < 0) fail('Legacy vercel.json must serve the prerendered homepage from /home.html.');
      else if (fallbackIndex >= 0 && homeRewriteIndex >= fallbackIndex) fail('Homepage static rewrite must run before the SPA fallback.');

      if (!prerenderSource.includes("return path.join(distDir, 'home.html');")) {
        fail('Legacy public prerender pipeline must keep the homepage in home.html so index.html stays the authenticated SPA fallback shell.');
      }
    }
  }

  for (const article of articleRegistry) {
    failures.push(...collectArticleContractFailures(article, articleRegistry));
    const prefix = `Article ${article?.slug || '(missing slug)'}`;
    const articlePath = getArticlePath(article.slug);
    const matchingRoutes = seoRouteManifest.filter((route) => route.path === articlePath && route.article?.slug === article.slug);
    if (matchingRoutes.length !== 1) fail(`${prefix} must resolve to exactly one SEO article route; found ${matchingRoutes.length}.`);
    const route = matchingRoutes[0];
    const expectedCanonical = `${SITE_ORIGIN}${articlePath}`;
    if (route) {
      if (!route.indexable || !route.includeInSitemap) fail(`${prefix} route must be indexable and included in the sitemap.`);
      if (route.canonicalUrl !== expectedCanonical) fail(`${prefix} canonical must be ${expectedCanonical}.`);
      if (route.lastModified !== article.updatedAt) fail(`${prefix} route lastModified must match updatedAt.`);
      if (!INDEXABLE_PUBLIC_ROUTES.some((candidate) => candidate.path === articlePath && candidate.article?.slug === article.slug)) {
        fail(`${prefix} is absent from INDEXABLE_PUBLIC_ROUTES and therefore from the shared prerender route set.`);
      }
    }

    const canonicalEntry = `<loc>${expectedCanonical}</loc>`;
    if (countOccurrences(sitemapXml, canonicalEntry) !== 1) fail(`${prefix} must appear exactly once in public/sitemap.xml.`);
    if (!sitemapXml.includes(`${canonicalEntry}\n    <lastmod>${article.updatedAt}</lastmod>`)) fail(`${prefix} sitemap lastmod must match updatedAt.`);

    if (deploymentChecks && !expoProduction) {
      const staticRewriteIndex = rewrites.findIndex(
        (rewrite) => rewrite.source === articlePath && rewrite.destination === `${articlePath}.html`
      );
      if (staticRewriteIndex < 0) fail(`${prefix} is missing its explicit legacy Vercel static rewrite.`);
      else if (fallbackIndex >= 0 && staticRewriteIndex >= fallbackIndex) fail(`${prefix} static rewrite must run before the SPA fallback.`);
    }
  }

  return failures;
}

export function validatePublicContent(options = {}) {
  const failures = collectPublicContentValidationFailures(options);
  if (failures.length > 0) {
    const error = new Error(`Public content validation failed with ${failures.length} issue${failures.length === 1 ? '' : 's'}.`);
    error.failures = failures;
    throw error;
  }
  return { articleCount: articleRegistry.length, indexableRouteCount: INDEXABLE_PUBLIC_ROUTES.length };
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
  try {
    const contentOnly = process.argv.includes('--content-only');
    const result = validatePublicContent({ deploymentChecks: !contentOnly });
    console.log(`Public content validation passed for ${result.articleCount} articles across ${result.indexableRouteCount} indexable public routes${contentOnly ? ' (deployment-neutral build mode)' : ''}.`);
    console.log('Editorial usefulness remains a human review gate; no word-count threshold is enforced.');
  } catch (error) {
    console.error(error.message);
    for (const failure of error.failures || []) console.error(`- ${failure}`);
    process.exit(1);
  }
}
