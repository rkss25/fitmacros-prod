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

export async function requestWelcomeEmailAfterOnboarding() {
  const user = auth.currentUser;

  if (!user) {
    return { ok: false, error: 'A signed-in account is required.' };
  }

  try {
    const idToken = await user.getIdToken();
    const response = await fetch(getFunctionsHttpUrl('sendWelcomeEmail'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ source: 'onboarding_completion' }),
    });
    const payload = await response.json().catch(() => ({}));

    return {
      ok: response.ok,
      message: String(payload?.message || '').trim(),
      error: response.ok ? '' : String(payload?.error || 'Unable to send welcome email.').trim(),
    };
  } catch (error) {
    return {
      ok: false,
      error: String(error?.message || 'Unable to send welcome email.').trim(),
    };
  }
}

export default { requestWelcomeEmailAfterOnboarding };
