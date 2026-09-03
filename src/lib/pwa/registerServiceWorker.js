import { notifyPwaUpdateAvailable } from './pwaUpdateEvents';

const SERVICE_WORKER_URL = '/sw.js';
const FITMACROS_CACHE_PREFIX = 'fitmacros-sw-';
const UPDATE_CHECK_THROTTLE_MS = 15 * 60 * 1000;
const PERIODIC_UPDATE_CHECK_MS = 4 * 60 * 60 * 1000;

let lastUpdateCheckAt = 0;

function isProductionBuild() {
  if (import.meta.env?.PROD === true) {
    return true;
  }

  return typeof process !== 'undefined' && process.env?.NODE_ENV === 'production';
}

function hasControlledPage() {
  return Boolean(navigator.serviceWorker?.controller);
}

async function checkForServiceWorkerUpdate(registration) {
  if (!registration?.update) {
    return;
  }

  const now = Date.now();

  if (now - lastUpdateCheckAt < UPDATE_CHECK_THROTTLE_MS) {
    return;
  }

  lastUpdateCheckAt = now;

  try {
    await registration.update();

    if (registration.waiting && hasControlledPage()) {
      notifyPwaUpdateAvailable(registration);
    }
  } catch {
    // Update checks are best-effort and should never interrupt app usage.
  }
}

function scheduleServiceWorkerUpdateChecks(registration) {
  if (!registration) {
    return;
  }

  const check = () => {
    void checkForServiceWorkerUpdate(registration);
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      check();
    }
  });

  window.addEventListener('focus', check);
  window.addEventListener('online', check);
  window.setInterval(check, PERIODIC_UPDATE_CHECK_MS);
}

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

  if (registration.waiting && hasControlledPage()) {
    notifyPwaUpdateAvailable(registration);
  }

  registration.addEventListener('updatefound', () => {
    const installingWorker = registration.installing;

    if (!installingWorker) {
      return;
    }

    installingWorker.addEventListener('statechange', () => {
      if (installingWorker.state === 'installed' && hasControlledPage()) {
        notifyPwaUpdateAvailable(registration);
      }
    });
  });
}

export function registerFitmacrosServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  if (!isProductionBuild()) {
    void unregisterExistingFitmacrosServiceWorkers();
    return;
  }

  const register = () => {
    navigator.serviceWorker
      .register(SERVICE_WORKER_URL)
      .then((registration) => {
        watchForServiceWorkerUpdates(registration);
        scheduleServiceWorkerUpdateChecks(registration);
        void checkForServiceWorkerUpdate(registration);
      })
      .catch(() => {
        // Service worker registration should never block app startup.
      });
  };

  if (document.readyState === 'complete') {
    register();
    return;
  }

  window.addEventListener('load', register, { once: true });
}
