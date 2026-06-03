const SERVICE_WORKER_URL = '/sw.js';

export function registerFitmacrosServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  if (!import.meta.env.PROD) {
    return;
  }

  window.addEventListener('load', () => {
    navigator.serviceWorker.register(SERVICE_WORKER_URL).catch(() => {
      // Service worker registration should never block app startup.
    });
  }, { once: true });
}
