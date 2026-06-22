import { auth, appRuntimeConfig } from '../../lib/firebase/client';

function getFunctionsHttpUrl(functionName) {
  const { firebase } = appRuntimeConfig;
  const region = firebase.functionsRegion || 'us-central1';
  const projectId = firebase.config.projectId;

  if (firebase.useEmulators) {
    return `http://${firebase.emulatorHost}:${firebase.functionsEmulatorPort}/${projectId}/${region}/${functionName}`;
  }

  return `https://${region}-${projectId}.cloudfunctions.net/${functionName}`;
}

async function postScanner(functionName, body = {}) {
  const user = auth.currentUser;

  if (!user || typeof user.getIdToken !== 'function') {
    return {
      ok: false,
      error: 'Sign in to use scanner.',
      code: 'scanner_auth_required',
    };
  }

  try {
    const response = await fetch(getFunctionsHttpUrl(functionName), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${await user.getIdToken()}`,
      },
      body: JSON.stringify(body || {}),
    });
    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        ok: false,
        error: String(payload?.error || 'Scanner is unavailable right now.'),
        code: String(payload?.code || 'scanner_request_failed'),
        status: response.status,
        retryAfterSeconds: Number(payload?.retryAfterSeconds || 0),
        retryAfterMs: Number(payload?.retryAfterMs || 0),
        result: payload?.result || null,
      };
    }

    return {
      ok: true,
      payload,
    };
  } catch (error) {
    return {
      ok: false,
      error: String(error?.message || 'Unable to reach scanner services.'),
      code: 'scanner_transport_failed',
    };
  }
}

export function lookupBarcodeProduct(barcode) {
  return postScanner('lookupBarcodeProduct', { barcode });
}

export function estimateFoodPhoto(payload) {
  return postScanner('estimateFoodPhoto', payload);
}

export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const value = String(reader.result || '');
      const commaIndex = value.indexOf(',');
      resolve(commaIndex >= 0 ? value.slice(commaIndex + 1) : value);
    };
    reader.onerror = () => reject(new Error('Unable to prepare this photo.'));
    reader.readAsDataURL(blob);
  });
}

export const scannerApiInternals = {
  getFunctionsHttpUrl,
};
