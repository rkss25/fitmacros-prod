const FITMACROS_SW_VERSION = 'fitmacros-sw-__FITMACROS_BUILD_ID__';
const STATIC_CACHE = `${FITMACROS_SW_VERSION}-static`;
const RUNTIME_CACHE = `${FITMACROS_SW_VERSION}-runtime`;
const OFFLINE_URL = '/offline.html';
const MAX_RUNTIME_CACHE_ENTRIES = 72;

const STATIC_ASSETS = [
  OFFLINE_URL,
  '/manifest.webmanifest',
  '/brand/fitmacros-favicon.svg',
  '/brand/fitmacros-mark.svg',
  '/icons/apple-touch-icon.png',
  '/icons/fitmacros-icon-192.png',
  '/icons/fitmacros-icon-512.png',
  '/icons/fitmacros-maskable-512.png',
];

const NETWORK_ONLY_HOSTS = [
  'firestore.googleapis.com',
  'identitytoolkit.googleapis.com',
  'securetoken.googleapis.com',
  'www.googleapis.com',
  'www.google-analytics.com',
  'www.googletagmanager.com',
  'api.paddle.com',
  'sandbox-api.paddle.com',
  'cdn.paddle.com',
  'checkout.paddle.com',
  'sandbox-checkout.paddle.com',
  'pagead2.googlesyndication.com',
  'googleads.g.doubleclick.net',
  'tpc.googlesyndication.com',
];

const NETWORK_ONLY_PATH_PREFIXES = [
  '/__/auth',
  '/__/firebase',
  '/__/functions',
  '/__/analytics',
  '/__/paddle',
];

function isNetworkOnlyRequest(url) {
  return (
    NETWORK_ONLY_HOSTS.includes(url.hostname) ||
    NETWORK_ONLY_PATH_PREFIXES.some((prefix) => url.pathname.startsWith(prefix)) ||
    url.hostname.endsWith('.googleapis.com') ||
    url.hostname.endsWith('.firebaseio.com') ||
    url.hostname.endsWith('.cloudfunctions.net') ||
    url.hostname.endsWith('.firebaseapp.com') ||
    url.hostname.endsWith('.sentry.io') ||
    url.hostname.endsWith('.ingest.sentry.io')
  );
}

function isBuildAsset(url) {
  return (
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/_expo/static/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/brand/') ||
    url.pathname === '/manifest.webmanifest'
  );
}

function isScriptLikeRequest(request, url) {
  return (
    request.destination === 'script' ||
    request.destination === 'worker' ||
    /\.(js|mjs|wasm)(\?|$)/.test(url.pathname)
  );
}

function isStyleLikeRequest(request, url) {
  return request.destination === 'style' || /\.css(\?|$)/.test(url.pathname);
}

function isHtmlResponse(response) {
  return String(response?.headers?.get('content-type') || '')
    .toLowerCase()
    .includes('text/html');
}

function hasExpectedAssetContentType(request, response, url) {
  if (!response || !response.ok) {
    return false;
  }

  const contentType = String(response.headers.get('content-type') || '').toLowerCase();

  if (isScriptLikeRequest(request, url)) {
    return (
      contentType.includes('javascript') ||
      contentType.includes('ecmascript') ||
      contentType.includes('application/wasm')
    );
  }

  if (isStyleLikeRequest(request, url)) {
    return contentType.includes('text/css');
  }

  return !isHtmlResponse(response);
}

async function cacheStaticAssets() {
  const cache = await caches.open(STATIC_CACHE);
  await cache.addAll(STATIC_ASSETS);
}

async function trimRuntimeCache(cache, maxEntries = MAX_RUNTIME_CACHE_ENTRIES) {
  const keys = await cache.keys();

  if (keys.length <= maxEntries) {
    return;
  }

  await Promise.all(keys.slice(0, keys.length - maxEntries).map((request) => cache.delete(request)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(cacheStaticAssets().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const expectedCaches = new Set([STATIC_CACHE, RUNTIME_CACHE]);
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames
        .filter((name) => name.startsWith('fitmacros-sw-') && !expectedCaches.has(name))
        .map((name) => caches.delete(name))
    );
    await self.clients.claim();
  })());
});

async function networkFirstNavigation(request) {
  try {
    const response = await fetch(request);
    if (response && response.ok && response.type === 'basic') {
      const cache = await caches.open(RUNTIME_CACHE);
      await cache.put(request, response.clone());
      await trimRuntimeCache(cache);
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    return cached || caches.match(OFFLINE_URL);
  }
}

async function cacheFirstAsset(request, url) {
  const cached = await caches.match(request);
  if (cached && hasExpectedAssetContentType(request, cached, url)) {
    return cached;
  }

  const response = await fetch(request);

  if (!hasExpectedAssetContentType(request, response, url)) {
    if (isScriptLikeRequest(request, url) && isHtmlResponse(response)) {
      return Response.error();
    }

    return response;
  }

  if (response.type === 'basic') {
    const cache = await caches.open(RUNTIME_CACHE);
    await cache.put(request, response.clone());
    await trimRuntimeCache(cache);
  }

  return response;
}

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  if (url.origin !== self.location.origin || isNetworkOnlyRequest(url)) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  if (isBuildAsset(url) || ['style', 'font', 'image'].includes(request.destination)) {
    event.respondWith(cacheFirstAsset(request, url));
  }
});
