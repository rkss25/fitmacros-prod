const FITMACROS_SW_VERSION = 'fitmacros-sw-v3';
const STATIC_CACHE = `${FITMACROS_SW_VERSION}-static`;
const RUNTIME_CACHE = `${FITMACROS_SW_VERSION}-runtime`;
const OFFLINE_URL = '/offline.html';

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
  'api.stripe.com',
  'js.stripe.com',
  'pagead2.googlesyndication.com',
  'googleads.g.doubleclick.net',
  'tpc.googlesyndication.com',
];

const NETWORK_ONLY_PATH_PREFIXES = [
  '/__/auth',
  '/__/firebase',
  '/__/functions',
  '/__/analytics',
  '/__/stripe',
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
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/brand/') ||
    url.pathname === '/manifest.webmanifest'
  );
}

async function cacheStaticAssets() {
  const cache = await caches.open(STATIC_CACHE);
  await cache.addAll(STATIC_ASSETS);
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
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    return cached || caches.match(OFFLINE_URL);
  }
}

async function cacheFirstAsset(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response && response.ok && response.type === 'basic') {
    const cache = await caches.open(RUNTIME_CACHE);
    cache.put(request, response.clone());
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
    event.respondWith(cacheFirstAsset(request));
  }
});
