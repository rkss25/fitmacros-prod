import { auth, appRuntimeConfig } from './client';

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

async function postToStripeFunction(functionName, fallbackMessage, payload = {}) {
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
        error: normalizeErrorMessage(responsePayload?.error, fallbackMessage),
      };
    }

    return {
      url: String(responsePayload?.url || '').trim(),
      error: '',
    };
  } catch (error) {
    return {
      url: '',
      error: normalizeErrorMessage(error?.message, fallbackMessage),
    };
  }
}

export async function createPremiumCheckoutSession({ billingInterval = 'monthly' } = {}) {
  return postToStripeFunction(
    'createStripeCheckoutSession',
    'Unable to start premium checkout right now.',
    { billingInterval }
  );
}

export async function createPremiumPortalSession() {
  return postToStripeFunction(
    'createStripePortalSession',
    'Unable to open subscription settings right now.'
  );
}

export default {
  createPremiumCheckoutSession,
  createPremiumPortalSession,
};
