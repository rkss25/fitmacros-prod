let firebaseClientPromise = null;

function isDevelopmentPreviewOrigin(origin = '') {
  const normalizedOrigin = String(origin || '').trim();
  return /localhost|127\.0\.0\.1|webcontainer\.io|github\.dev|codespaces/i.test(normalizedOrigin);
}

function getTransportErrorMessage(error, fallback = 'Unable to complete this request right now.') {
  const defaultMessage = String(error?.message || fallback);
  const currentOrigin = typeof window !== 'undefined' ? String(window.location?.origin || '') : '';

  if (/Failed to fetch/i.test(defaultMessage) && isDevelopmentPreviewOrigin(currentOrigin)) {
    return 'Unable to reach Firebase Functions from this preview origin yet. Add this local/container origin to PUBLIC_ALLOWED_ORIGINS or PUBLIC_ALLOWED_ORIGIN_PATTERNS, then redeploy Functions.';
  }

  if (/Runtime configuration error/i.test(defaultMessage)) {
    return 'Account deletion is unavailable until Firebase runtime configuration is provided.';
  }

  return defaultMessage;
}

async function loadFirebaseClient() {
  if (!firebaseClientPromise) {
    firebaseClientPromise = import('../../../lib/firebase/client');
  }

  return firebaseClientPromise;
}

function buildFunctionsHttpUrl(config, functionName) {
  const { firebase } = config;
  const region = firebase.functionsRegion || 'us-central1';
  const projectId = firebase.config.projectId;

  if (firebase.useEmulators) {
    return `http://${firebase.emulatorHost}:${firebase.functionsEmulatorPort}/${projectId}/${region}/${functionName}`;
  }

  return `https://${region}-${projectId}.cloudfunctions.net/${functionName}`;
}


function shouldSkipPassiveStatusCheck(config) {
  if (config?.firebase?.useEmulators) {
    return false;
  }

  // The account-deletion status check is a passive guard. It must not spam
  // staging/dev consoles or block the app when the Cloud Function CORS allowlist
  // is being adjusted. User-triggered delete/restore actions still call the
  // Functions endpoint directly.
  if (config?.app?.isStaging || config?.app?.isDevelopment) {
    return true;
  }

  const currentOrigin = typeof window !== 'undefined' ? String(window.location?.origin || '') : '';
  return isDevelopmentPreviewOrigin(currentOrigin);
}

async function getPassiveStatusSkipResult() {
  try {
    const { appRuntimeConfig } = await loadFirebaseClient();
    if (shouldSkipPassiveStatusCheck(appRuntimeConfig)) {
      return {
        ok: true,
        status: 'unknown',
        skipped: true,
        reason: 'development-preview-origin',
      };
    }
  } catch {
    // Fall through to the normal transport path so existing runtime-config handling remains intact.
  }

  return null;
}

async function postAccountDeletion(functionName, body = {}) {
  let auth;
  let appRuntimeConfig;

  try {
    ({ auth, appRuntimeConfig } = await loadFirebaseClient());
  } catch (error) {
    return { ok: false, error: getTransportErrorMessage(error, 'Account deletion is unavailable right now.') };
  }

  const user = auth?.currentUser;
  if (!user) {
    return { ok: false, error: 'You need to sign in first.' };
  }

  let idToken = '';
  try {
    idToken = await user.getIdToken();
  } catch (error) {
    return { ok: false, error: getTransportErrorMessage(error, 'Unable to verify your session right now.') };
  }

  try {
    const response = await fetch(buildFunctionsHttpUrl(appRuntimeConfig, functionName), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(body),
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { ok: false, error: String(payload?.error || 'Unable to complete this request right now.') };
    }

    return { ok: true, ...payload };
  } catch (error) {
    return { ok: false, error: getTransportErrorMessage(error) };
  }
}

export async function getAccountDeletionStatus() {
  const skipped = await getPassiveStatusSkipResult();
  if (skipped) return skipped;
  return postAccountDeletion('getAccountDeletionStatus');
}

export function requestAccountDeletion(mode) {
  return postAccountDeletion('requestAccountDeletion', { mode });
}

export function restoreAccountDeletion() {
  return postAccountDeletion('restoreAccountDeletion');
}
