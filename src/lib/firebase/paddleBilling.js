import { readClientEnvironment } from '../../runtime/config/clientEnvironment';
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

function getPaddleEnv(env = readClientEnvironment()) {
  const rawEnv = String(env.VITE_PADDLE_ENV || 'sandbox')
    .trim()
    .toLowerCase();

  return PADDLE_ENVIRONMENTS.has(rawEnv) ? rawEnv : 'sandbox';
}

function getPaddleConfig(env = readClientEnvironment()) {
  return {
    environment: getPaddleEnv(env),
    clientToken: String(env.VITE_PADDLE_CLIENT_TOKEN || '').trim(),
    monthlyPriceId: String(env.VITE_PADDLE_PREMIUM_MONTHLY_PRICE_ID || '').trim(),
    annualPriceId: String(env.VITE_PADDLE_PREMIUM_ANNUAL_PRICE_ID || '').trim(),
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
      ...responsePayload,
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

export async function createPremiumCheckoutIntent({ billingInterval = 'monthly' } = {}) {
  const result = await postToPaddleFunction(
    'createPremiumCheckoutIntent',
    'Unable to prepare Premium checkout right now.',
    { billingInterval }
  );

  return {
    customerId: result.customerId || '',
    priceId: String(result.priceId || '').trim(),
    billingInterval: String(result.billingInterval || billingInterval || 'monthly').trim(),
    checkoutMode: String(result.checkoutMode || '').trim(),
    trialEligible: Boolean(result.trialEligible),
    trialUsed: Boolean(result.trialUsed),
    trialEligibilityReason: String(result.trialEligibilityReason || '').trim(),
    error: result.error || '',
  };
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
  const checkoutIntent = await createPremiumCheckoutIntent({ billingInterval: normalizedInterval });

  if (checkoutIntent.error || !checkoutIntent.priceId) {
    return {
      opened: false,
      error: checkoutIntent.error || 'Premium checkout is not configured yet.',
    };
  }

  const priceId = checkoutIntent.priceId;

  let unregisterCheckoutCallbacks = null;

  try {
    const Paddle = await initializePaddle();
    unregisterCheckoutCallbacks = registerCheckoutCallbacks({ onCompleted, onClosed, onError });

    const checkoutCustomer = checkoutIntent.customerId
      ? { id: checkoutIntent.customerId }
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
        checkoutMode: checkoutIntent.checkoutMode || '',
        trialEligible: checkoutIntent.trialEligible ? 'true' : 'false',
        product: 'fitmacros_premium',
      },
      settings: {
        variant: 'one-page',
      },
    });

    return {
      opened: true,
      error: '',
      checkoutMode: checkoutIntent.checkoutMode || '',
      trialEligible: Boolean(checkoutIntent.trialEligible),
      trialUsed: Boolean(checkoutIntent.trialUsed),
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
  createPremiumCheckoutIntent,
  openPremiumCheckout,
  syncPaddleBillingState,
  createPremiumPortalSession,
};

export const __paddleBillingTestUtils = {
  getPaddleConfig,
  getPriceIdForInterval,
  registerCheckoutCallbacks,
};
