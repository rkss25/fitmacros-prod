import { auth, appRuntimeConfig } from '../../../lib/firebase/client';

function getFunctionsHttpUrl(functionName) {
  const { firebase } = appRuntimeConfig;
  const region = firebase.functionsRegion || 'us-central1';
  const projectId = firebase.config.projectId;

  if (firebase.useEmulators) {
    return `http://${firebase.emulatorHost}:${firebase.functionsEmulatorPort}/${projectId}/${region}/${functionName}`;
  }

  return `https://${region}-${projectId}.cloudfunctions.net/${functionName}`;
}

export function isDevelopmentPreviewOrigin(origin = '') {
  const normalizedOrigin = String(origin || '').trim();
  return /localhost|127\.0\.0\.1|webcontainer\.io|github\.dev|codespaces/i.test(normalizedOrigin);
}

function getTransportErrorMessage(error) {
  const defaultMessage = String(error?.message || 'Unable to send your message right now.');

  const currentOrigin = typeof window !== 'undefined' ? String(window.location?.origin || '') : '';

  if (/Failed to fetch/i.test(defaultMessage) && isDevelopmentPreviewOrigin(currentOrigin)) {
    return 'Unable to reach Firebase Functions from this preview origin yet. Add this local/container origin to PUBLIC_ALLOWED_ORIGINS or PUBLIC_ALLOWED_ORIGIN_PATTERNS, then redeploy Functions.';
  }

  return defaultMessage;
}

async function post(functionName, body, { requireAuth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };

  if (requireAuth) {
    const user = auth.currentUser;
    if (!user) {
      return { ok: false, error: 'You need to sign in before sending product feedback.' };
    }
    headers.Authorization = `Bearer ${await user.getIdToken()}`;
  }

  try {
    const response = await fetch(getFunctionsHttpUrl(functionName), {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { ok: false, error: String(payload?.error || 'Unable to send your message right now.') };
    }
    return { ok: true, message: String(payload?.message || 'Sent successfully.') };
  } catch (error) {
    return { ok: false, error: getTransportErrorMessage(error) };
  }
}

export function submitContactInquiry(payload) {
  return post('submitContactInquiry', payload);
}

export function submitFeedback(payload) {
  return post('submitFeedback', payload, { requireAuth: true });
}
