import { auth, appRuntimeConfig } from './client';

function getFunctionsHttpUrl(functionName) {
  const { firebase } = appRuntimeConfig;
  const region = firebase.functionsRegion || 'us-central1';
  const projectId = firebase.config.projectId;

  if (firebase.useEmulators) {
    return `http://${firebase.emulatorHost}:${firebase.functionsEmulatorPort}/${projectId}/${region}/${functionName}`;
  }

  return `https://${region}-${projectId}.cloudfunctions.net/${functionName}`;
}

export async function syncMyAutoLogNow({ templateId = '' } = {}) {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    return { ok: false, skipped: true, reason: 'not_signed_in' };
  }

  const idToken = await currentUser.getIdToken();
  const response = await fetch(getFunctionsHttpUrl('syncMyAutoLogNow'), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ templateId }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    return {
      ok: false,
      error: payload?.error || 'Unable to sync auto-log right now.',
    };
  }

  return {
    ok: true,
    payload,
  };
}

// FILE: /src/lib/firebase/autoLogServerSync.js
