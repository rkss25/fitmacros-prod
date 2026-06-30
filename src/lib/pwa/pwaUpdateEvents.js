export const PWA_UPDATE_AVAILABLE_EVENT = 'fitmacros:pwa-update-available';
export const PWA_UPDATE_APPLYING_EVENT = 'fitmacros:pwa-update-applying';

let waitingRegistration = null;
let reloadingForUpdate = false;

export function notifyPwaUpdateAvailable(registration) {
  waitingRegistration = registration || waitingRegistration;

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PWA_UPDATE_AVAILABLE_EVENT, { detail: { registration: waitingRegistration } }));
  }
}

export function getWaitingPwaRegistration() {
  return waitingRegistration;
}

export function subscribePwaUpdateAvailable(listener) {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const handler = (event) => listener(event.detail?.registration || waitingRegistration);
  window.addEventListener(PWA_UPDATE_AVAILABLE_EVENT, handler);

  if (waitingRegistration) {
    listener(waitingRegistration);
  }

  return () => window.removeEventListener(PWA_UPDATE_AVAILABLE_EVENT, handler);
}

export async function applyPwaUpdate(registration = waitingRegistration) {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return false;
  }

  const activeRegistration = registration || waitingRegistration;
  const waitingWorker = activeRegistration?.waiting;

  if (!waitingWorker) {
    window.location.reload();
    return true;
  }

  if (reloadingForUpdate) {
    return true;
  }

  reloadingForUpdate = true;
  window.dispatchEvent(new CustomEvent(PWA_UPDATE_APPLYING_EVENT));

  navigator.serviceWorker.addEventListener(
    'controllerchange',
    () => {
      window.location.reload();
    },
    { once: true }
  );

  waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  return true;
}
