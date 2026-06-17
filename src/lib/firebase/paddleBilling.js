import { auth, appRuntimeConfig } from './client';

const PADDLE_SCRIPT_URL = 'https://cdn.paddle.com/paddle/v2/paddle.js';
const PADDLE_ENVIRONMENTS = new Set(['sandbox', 'live']);
const CHECKOUT_COMPLETED_EVENT = 'checkout.completed';
const CHECKOUT_CLOSED_EVENT = 'checkout.closed';
const CHECKOUT_ERROR_EVENT = 'checkout.error';
const CHECKOUT_PAYMENT_FAILED_EVENT = 'checkout.payment.failed';

let paddleLoadPromise = null;
let paddleInitialized = false;
const paddleEventListeners = new Set();

function getPaddleEnv() {
  const rawEnv = String(import.meta.env.VITE_PADDLE_ENV || 'sandbox')
    .trim()
    .toLowerCase();

  return PADDLE_ENVIRONMENTS.has(rawEnv) ? rawEnv : 'sandbox';
}

function getPaddleConfig() {
  return {
    environment: getPaddleEnv(),
    clientToken: String(import.meta.env.VITE_PADDLE_CLIENT_TOKEN || '').trim(),
    monthlyPriceId: String(import.meta.env.VITE_PADDLE_PREMIUM_MONTHLY_PRICE_ID || '').trim(),
    annualPriceId: String(import.meta.env.VITE_PADDLE_PREMIUM_ANNUAL_PRICE_ID || '').trim(),
  };
}

function resolveReturnUrl() {
  if (typeof window === 'undefined') {
    return '';
  }

  return window.location.origin;
}

function normalizeErrorMessage(message, fallbackMessage) {
  const text = String(message || '').trim();
  return text || fallbackMessage;
}

function getFunctionsHttpUrl(functionName) {
  const { firebase } = appRuntimeConfig;
  const region = firebase.functionsRegion || 'us-central1';
  const projectId = firebase.config.projectId;

  if (firebase.useEmulators) {
    return `http://${firebase.emulatorHost}:${firebase.functionsEmulatorPort}/${projectId}/${region}/${functionName}`;
  }

  return `https://${region}-${projectId}.cloudfunctions.net/${functionName}`;
}

function loadPaddleScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Paddle checkout is only available in the browser.'));
  }

  if (window.Paddle) {
    return Promise.resolve(window.Paddle);
  }

  if (paddleLoadPromise) {
    return paddleLoadPromise;
  }

  paddleLoadPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector(`script[src="${PADDLE_SCRIPT_URL}"]`);

    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(window.Paddle), { once: true });
      existingScript.addEventListener('error', () => reject(new Error('Unable to load Paddle checkout.')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = PADDLE_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(window.Paddle);
    script.onerror = () => reject(new Error('Unable to load Paddle checkout.'));
    document.head.appendChild(script);
  });

  return paddleLoadPromise;
}

function notifyPaddleListeners(event) {
  paddleEventListeners.forEach((listener) => {
    try {
      listener(event || {});
    } catch {
      // Checkout callbacks should not break Paddle's own event flow.
    }
  });
}

async function initializePaddle() {
  const config = getPaddleConfig();

  if (!config.clientToken) {
    throw new Error('Paddle checkout is not configured yet.');
  }

  const Paddle = await loadPaddleScript();

  if (!Paddle) {
    throw new Error('Paddle checkout is not available right now.');
  }

  if (!paddleInitialized) {
    if (config.environment === 'sandbox' && Paddle.Environment?.set) {
      Paddle.Environment.set('sandbox');
    }

    Paddle.Initialize({
      token: config.clientToken,
      eventCallback: notifyPaddleListeners,
    });
    paddleInitialized = true;
  }

  return Paddle;
}

function getPriceIdForInterval(billingInterval = 'monthly') {
  const config = getPaddleConfig();
  const normalizedInterval = String(billingInterval || '').trim().toLowerCase();

  return normalizedInterval === 'annual' || normalizedInterval === 'yearly'
    ? config.annualPriceId
    : config.monthlyPriceId;
}

function registerCheckoutCallbacks({ onCompleted, onClosed, onError } = {}) {
  const listener = (event) => {
    const eventName = String(event?.name || '').trim();

    if (eventName === CHECKOUT_COMPLETED_EVENT) {
      if (typeof onCompleted === 'function') {
        onCompleted(event);
      }
      paddleEventListeners.delete(listener);
      return;
    }

    if (eventName === CHECKOUT_CLOSED_EVENT) {
      if (typeof onClosed === 'function') {
        onClosed(event);
      }
      paddleEventListeners.delete(listener);
      return;
    }

    if (eventName === CHECKOUT_ERROR_EVENT || eventName === CHECKOUT_PAYMENT_FAILED_EVENT) {
      if (typeof onError === 'function') {
        onError(event);
      }
    }
  };

  paddleEventListeners.add(listener);
  return () => paddleEventListeners.delete(listener);
}

async function postToPaddleFunction(functionName, fallbackMessage, payload = {}) {
  const user = auth.currentUser;

  if (!user) {
    return {
      url: '',
      error: 'You must be signed in to continue.',
    };
  }

  try {
    const idToken = await user.getIdToken();
    const response = await fetch(getFunctionsHttpUrl(functionName), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        returnUrl: resolveReturnUrl(),
        ...payload,
      }),
    });

    const responsePayload = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        url: '',
        customerId: '',
        error: normalizeErrorMessage(responsePayload?.error, fallbackMessage),
      };
    }

    return {
      url: String(responsePayload?.url || '').trim(),
      customerId: String(responsePayload?.customerId || '').trim(),
      error: '',
    };
  } catch (error) {
    return {
      url: '',
      customerId: '',
      error: normalizeErrorMessage(error?.message, fallbackMessage),
    };
  }
}

export async function ensurePaddleCustomerProfile() {
  return postToPaddleFunction(
    'createPaddleCustomerProfile',
    'Unable to prepare premium checkout right now.'
  );
}

export async function openPremiumCheckout({
  billingInterval = 'monthly',
  onCompleted,
  onClosed,
  onError,
} = {}) {
  const user = auth.currentUser;

  if (!user) {
    return {
      opened: false,
      error: 'You must be signed in to continue.',
    };
  }

  const normalizedInterval = String(billingInterval || '').trim().toLowerCase() === 'annual'
    ? 'annual'
    : 'monthly';
  const priceId = getPriceIdForInterval(normalizedInterval);

  if (!priceId) {
    return {
      opened: false,
      error: normalizedInterval === 'annual'
        ? 'Paddle annual premium price id is not configured.'
        : 'Paddle monthly premium price id is not configured.',
    };
  }

  const customerResult = await ensurePaddleCustomerProfile();

  if (customerResult.error) {
    return {
      opened: false,
      error: customerResult.error,
    };
  }

  let unregisterCheckoutCallbacks = null;

  try {
    const Paddle = await initializePaddle();
    unregisterCheckoutCallbacks = registerCheckoutCallbacks({ onCompleted, onClosed, onError });

    const checkoutCustomer = customerResult.customerId
      ? { id: customerResult.customerId }
      : user.email
        ? { email: user.email }
        : {};

    Paddle.Checkout.open({
      items: [{ priceId, quantity: 1 }],
      ...(Object.keys(checkoutCustomer).length ? { customer: checkoutCustomer } : {}),
      customData: {
        firebaseUid: user.uid,
        billingInterval: normalizedInterval,
        billingProvider: 'paddle',
        product: 'fitmacros_premium',
      },
      settings: {
        variant: 'one-page',
      },
    });

    return {
      opened: true,
      error: '',
    };
  } catch (error) {
    if (typeof unregisterCheckoutCallbacks === 'function') {
      unregisterCheckoutCallbacks();
    }

    return {
      opened: false,
      error: normalizeErrorMessage(error?.message, 'Unable to start premium checkout right now.'),
    };
  }
}

export async function syncPaddleBillingState() {
  return postToPaddleFunction(
    'syncPaddleBillingState',
    'Unable to sync premium access right now.'
  );
}

export async function createPremiumPortalSession() {
  return postToPaddleFunction(
    'createPaddlePortalSession',
    'Unable to open subscription settings right now.'
  );
}

export default {
  ensurePaddleCustomerProfile,
  openPremiumCheckout,
  syncPaddleBillingState,
  createPremiumPortalSession,
};

export const __paddleBillingTestUtils = {
  getPaddleConfig,
  getPriceIdForInterval,
  registerCheckoutCallbacks,
};
