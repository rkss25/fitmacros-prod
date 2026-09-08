import { readClientEnvironment } from '../../../runtime/config/clientEnvironment';

const TURNSTILE_SCRIPT_ID = 'fm-turnstile-script';
const TURNSTILE_SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let turnstileScriptPromise = null;

export function getTurnstileSiteKey(env = readClientEnvironment()) {
  return String(env.VITE_TURNSTILE_SITE_KEY || '').trim();
}

export function isTurnstileConfiguredOnClient() {
  return Boolean(getTurnstileSiteKey());
}

export function ensureTurnstileScriptLoaded() {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.turnstile) return Promise.resolve(true);
  if (turnstileScriptPromise) return turnstileScriptPromise;

  turnstileScriptPromise = new Promise((resolve) => {
    const existingScript = document.getElementById(TURNSTILE_SCRIPT_ID);
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(Boolean(window.turnstile)), { once: true });
      existingScript.addEventListener('error', () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = TURNSTILE_SCRIPT_ID;
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(Boolean(window.turnstile));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

  return turnstileScriptPromise;
}
