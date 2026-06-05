import { notifyPwaUpdateAvailable } from './pwaUpdateEvents';

const SERVICE_WORKER_URL = '/sw.js';
const FITMACROS_CACHE_PREFIX = 'fitmacros-sw-';

async function unregisterExistingFitmacrosServiceWorkers() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      registrations
        .filter((registration) => {
          const scriptUrl = String(registration?.active?.scriptURL || registration?.installing?.scriptURL || registration?.waiting?.scriptURL || '');
          return !scriptUrl || scriptUrl.endsWith(SERVICE_WORKER_URL);
        })
        .map((registration) => registration.unregister())
    );
  } catch {
    // Development cleanup should never block startup.
  }

  if (typeof caches === 'undefined') {
    return;
  }

  try {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames
        .filter((cacheName) => cacheName.startsWith(FITMACROS_CACHE_PREFIX))
        .map((cacheName) => caches.delete(cacheName))
    );
  } catch {
    // Cache cleanup is best-effort only.
  }
}

function watchForServiceWorkerUpdates(registration) {
  if (!registration) {
    return;
  }

  if (registration.waiting && navigator.serviceWorker.controller) {
    notifyPwaUpdateAvailable(registration);
  }

  registration.addEventListener('updatefound', () => {
    const installingWorker = registration.installing;

    if (!installingWorker) {
      return;
    }

    installingWorker.addEventListener('statechange', () => {
      if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
        notifyPwaUpdateAvailable(registration);
      }
    });
  });
}

export function registerFitmacrosServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  if (!import.meta.env.PROD) {
    void unregisterExistingFitmacrosServiceWorkers();
    return;
  }

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(SERVICE_WORKER_URL)
      .then((registration) => {
        watchForServiceWorkerUpdates(registration);
        void registration.update?.();
      })
      .catch(() => {
        // Service worker registration should never block app startup.
      });
  }, { once: true });
}
