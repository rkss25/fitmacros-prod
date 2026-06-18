import {
  isPwaInstallDismissed,
  isStandalonePwa,
  markPwaInstallAccepted,
  markPwaInstallDismissed,
  readPwaInstallMeasurement,
  recordPwaInstallOutcome,
  recordPwaInstallSurfaceShown,
  shouldShowIosInstallGuidance,
} from './pwaRuntime';

const PWA_INSTALL_EVENT = 'fitmacros:pwa-install-state-change';

let deferredPrompt = null;
let initialized = false;
const listeners = new Set();

function getPromptState() {
  const standalone = isStandalonePwa();
  const dismissed = isPwaInstallDismissed();
  const iosGuidance = shouldShowIosInstallGuidance();

  // Prior native-install acceptance is kept as measurement only. It must not
  // hide More > Install App after the user removes the installed PWA.
  return {
    available: Boolean(deferredPrompt) && !standalone && !dismissed,
    iosGuidance: iosGuidance && !dismissed,
    installed: standalone,
    dismissed,
    measurement: readPwaInstallMeasurement(),
  };
}

function notify() {
  const state = getPromptState();
  listeners.forEach((listener) => listener(state));

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PWA_INSTALL_EVENT, { detail: state }));
  }
}

export function initializePwaInstallPromptCapture() {
  if (initialized || typeof window === 'undefined') {
    return;
  }

  initialized = true;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    notify();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    markPwaInstallAccepted();
    recordPwaInstallOutcome('accepted', 'appinstalled');
    notify();
  });
}

export function subscribePwaInstallPrompt(listener) {
  initializePwaInstallPromptCapture();
  listeners.add(listener);
  listener(getPromptState());

  return () => {
    listeners.delete(listener);
  };
}

export function readPwaInstallPromptState() {
  return getPromptState();
}

export async function promptPwaInstall() {
  initializePwaInstallPromptCapture();

  if (!deferredPrompt) {
    return { outcome: 'unavailable' };
  }

  const promptEvent = deferredPrompt;
  deferredPrompt = null;

  try {
    await promptEvent.prompt?.();
    const choice = await promptEvent.userChoice;
    const outcome = String(choice?.outcome || 'dismissed');

    if (outcome === 'accepted') {
      markPwaInstallAccepted();
      recordPwaInstallOutcome('accepted', 'native_prompt');
    } else {
      markPwaInstallDismissed();
      recordPwaInstallOutcome('dismissed', 'native_prompt');
    }

    notify();
    return { outcome };
  } catch {
    recordPwaInstallOutcome('error', 'native_prompt');
    notify();
    return { outcome: 'error' };
  }
}

export function dismissPwaInstallPrompt(surface = 'manual') {
  deferredPrompt = null;
  markPwaInstallDismissed();
  recordPwaInstallOutcome('dismissed', surface);
  notify();
}

export function recordPwaInstallSurface(surface = 'unknown') {
  recordPwaInstallSurfaceShown(surface);
  notify();
}

export { PWA_INSTALL_EVENT };
