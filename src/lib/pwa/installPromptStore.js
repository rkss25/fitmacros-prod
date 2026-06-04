import {
  hasAcceptedPwaInstall,
  isPwaInstallDismissed,
  isStandalonePwa,
  markPwaInstallAccepted,
  markPwaInstallDismissed,
  shouldShowIosInstallGuidance,
} from './pwaRuntime';

const PWA_INSTALL_EVENT = 'fitmacros:pwa-install-state-change';

let deferredPrompt = null;
let initialized = false;
const listeners = new Set();

function getPromptState() {
  const standalone = isStandalonePwa();
  const dismissed = isPwaInstallDismissed();
  const accepted = hasAcceptedPwaInstall();
  const iosGuidance = shouldShowIosInstallGuidance();

  return {
    available: Boolean(deferredPrompt) && !standalone && !dismissed && !accepted,
    iosGuidance: iosGuidance && !dismissed && !accepted,
    installed: standalone || accepted,
    dismissed,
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
    } else {
      markPwaInstallDismissed();
    }

    notify();
    return { outcome };
  } catch {
    notify();
    return { outcome: 'error' };
  }
}

export function dismissPwaInstallPrompt() {
  deferredPrompt = null;
  markPwaInstallDismissed();
  notify();
}

export { PWA_INSTALL_EVENT };
