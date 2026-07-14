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

async function postAdmin(functionName, body = {}) {
  const user = auth.currentUser;

  if (!user || typeof user.getIdToken !== 'function') {
    return {
      ok: false,
      error: 'Sign in with an admin account to continue.',
      code: 'admin_auth_required',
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
        error: String(payload?.error || 'Unable to complete this admin request.'),
        code: String(payload?.code || 'admin_request_failed'),
      };
    }

    return {
      ok: true,
      payload,
    };
  } catch (error) {
    return {
      ok: false,
      error: String(error?.message || 'Unable to reach admin services right now.'),
      code: 'admin_transport_failed',
    };
  }
}

export function adminGetOverview(options = {}) {
  return postAdmin('adminGetOverview', options);
}

export function adminGetOverviewSummary() {
  return postAdmin('adminGetOverviewSummary');
}

export function adminGetDailyUserMovement(options = {}) {
  return postAdmin('adminGetDailyUserMovement', options);
}

export function adminGetAutoBackfillOverview() {
  return postAdmin('adminGetAutoBackfillOverview');
}

export function adminGetServerJobsOverview() {
  return postAdmin('adminGetServerJobsOverview');
}

export function adminRebuildMetricsAggregates() {
  return postAdmin('adminRebuildMetricsAggregates');
}

export function adminGetAuditLogs(limit = 25) {
  return postAdmin('adminGetAuditLogs', { limit });
}

export function adminGetJobRuns(options = 25) {
  if (typeof options === 'number') {
    return postAdmin('adminGetJobRuns', { limit: options });
  }

  return postAdmin('adminGetJobRuns', options || {});
}

export function adminPreviewServerJob(jobKey) {
  return postAdmin('adminPreviewServerJob', { jobKey });
}

export function adminRunServerJob(jobKey) {
  return postAdmin('adminRunServerJob', { jobKey });
}

export function adminPreviewAutoBackfill() {
  return postAdmin('adminPreviewAutoBackfill');
}

export function adminRunAutoBackfill() {
  return postAdmin('adminRunAutoBackfill');
}

export const adminApiInternals = {
  getFunctionsHttpUrl,
};
