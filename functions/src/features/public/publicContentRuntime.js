import { cacheScopes, createCacheRuntime, createPersistentCacheAdapter } from '../../lib/runtime/cacheRuntime';
import { infoPages, publicPathToInfoPageKey } from './infoPages';
import { pageContent } from './pageContent';
import { companyLinks, legalLinks, socialLinks, faqItems } from './publicContent';
import { growthPageContent } from './growthPageContent';

const PUBLIC_CONTENT_TTL_MS = 5 * 60 * 1000;

const publicContentCache = createCacheRuntime({
  persistentAdapter: createPersistentCacheAdapter({
    storage: typeof window !== 'undefined' ? window.sessionStorage : null,
    namespace: 'fitmacros_public_content_v2',
  }),
});

function deepClone(value) {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }

  return JSON.parse(JSON.stringify(value));
}

function readOrPopulatePublicContent(key, sourceValue, { scope = cacheScopes.publicPage } = {}) {
  if (sourceValue == null) {
    return null;
  }

  const cachedValue = publicContentCache.get(key, { scope });

  if (cachedValue !== undefined) {
    return deepClone(cachedValue);
  }

  const clonedValue = deepClone(sourceValue);

  publicContentCache.set(key, clonedValue, {
    scope,
    ttlMs: PUBLIC_CONTENT_TTL_MS,
    persistent: true,
  });

  return deepClone(clonedValue);
}

export function getPublicInfoPage(pageKey) {
  if (!pageKey || !Object.prototype.hasOwnProperty.call(infoPages, pageKey)) {
    return null;
  }

  return readOrPopulatePublicContent(`info_page:${pageKey}`, infoPages[pageKey]);
}

export function getPublicInfoPageForPath(pathname = '/') {
  const pageKey = publicPathToInfoPageKey[pathname];
  return pageKey ? getPublicInfoPage(pageKey) : null;
}


export function getGrowthPageContent(pageKey) {
  if (!pageKey || !Object.prototype.hasOwnProperty.call(growthPageContent, pageKey)) {
    return null;
  }

  return readOrPopulatePublicContent(`growth_page:${pageKey}`, growthPageContent[pageKey]);
}

export function getPublicPageContent(pageKey) {
  if (!pageKey || !Object.prototype.hasOwnProperty.call(pageContent, pageKey)) {
    return null;
  }

  return readOrPopulatePublicContent(`public_page:${pageKey}`, pageContent[pageKey]);
}

export function getPublicFooterContent() {
  return readOrPopulatePublicContent(
    'public_footer:links',
    {
      companyLinks,
      legalLinks,
      socialLinks,
      faqItems,
    },
    { scope: cacheScopes.publicMetadata }
  );
}

export function clearPublicContentCache() {
  publicContentCache.invalidateScope(cacheScopes.publicPage);
  publicContentCache.invalidateScope(cacheScopes.publicMetadata);
}
