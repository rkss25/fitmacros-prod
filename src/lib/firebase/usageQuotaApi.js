import { auth, appRuntimeConfig } from './client';

const BLOCKED_CACHE_PREFIX = 'fitmacros:usageQuotaBlocked:v1';

export const usageQuotaTypes = Object.freeze({
  mealPhotoEditChange: 'meal_photo_edit_change',
  profilePhotoChange: 'profile_photo_change',
  templateManagement: 'template_management',
  dailyLogManagement: 'daily_log_management',
  foodPhoto: 'food_photo',
  barcode: 'barcode',
  voiceLog: 'voice_log',
});

function getFunctionsHttpUrl(functionName) {
  const { firebase } = appRuntimeConfig;
  const region = firebase.functionsRegion || 'us-central1';
  const projectId = firebase.config.projectId;

  if (firebase.useEmulators) {
    return `http://${firebase.emulatorHost}:${firebase.functionsEmulatorPort}/${projectId}/${region}/${functionName}`;
  }

  return `https://${region}-${projectId}.cloudfunctions.net/${functionName}`;
}

function getBlockedCacheKey(uid, type) {
  return `${BLOCKED_CACHE_PREFIX}:${String(uid || '').trim()}:${String(type || '').trim()}`;
}

function readBlockedCache(uid, type, nowMs = Date.now()) {
  if (typeof window === 'undefined' || !window.localStorage || !uid || !type) return null;

  try {
    const parsed = JSON.parse(window.localStorage.getItem(getBlockedCacheKey(uid, type)) || 'null');
    const resetAtMs = Date.parse(String(parsed?.resetAt || ''));
    if (!parsed || parsed.blocked !== true || !Number.isFinite(resetAtMs) || resetAtMs <= nowMs) {
      window.localStorage.removeItem(getBlockedCacheKey(uid, type));
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeBlockedCache(uid, type, payload = {}) {
  if (typeof window === 'undefined' || !window.localStorage || !uid || !type) return;

  const resetAt = String(payload?.resetAt || '').trim();
  if (!resetAt || Date.parse(resetAt) <= Date.now()) return;

  try {
    window.localStorage.setItem(getBlockedCacheKey(uid, type), JSON.stringify({
      blocked: true,
      type,
      period: payload.period || '',
      periodKey: payload.periodKey || '',
      resetAt,
      limit: payload.limit ?? null,
      used: payload.used ?? null,
      remaining: 0,
      accessTier: payload.accessTier || '',
      error: payload.error || '',
    }));
  } catch {
    // Quota cache is a best-effort read saver only.
  }
}

function clearBlockedCache(uid, type) {
  if (typeof window === 'undefined' || !window.localStorage || !uid || !type) return;
  try {
    window.localStorage.removeItem(getBlockedCacheKey(uid, type));
  } catch {
    // Ignore cache cleanup failures.
  }
}

async function postQuota(functionName, body = {}) {
  const user = auth.currentUser;

  if (!user || typeof user.getIdToken !== 'function') {
    return {
      ok: false,
      allowed: false,
      code: 'usage_quota_auth_required',
      error: 'Sign in to continue.',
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
    const normalized = {
      ok: response.ok && payload?.allowed !== false,
      allowed: Boolean(payload?.allowed),
      code: String(payload?.code || ''),
      error: String(payload?.error || ''),
      type: String(payload?.type || body?.type || ''),
      period: String(payload?.period || ''),
      periodKey: String(payload?.periodKey || ''),
      resetAt: String(payload?.resetAt || ''),
      limit: payload?.limit ?? null,
      used: payload?.used ?? null,
      remaining: payload?.remaining ?? null,
      accessTier: String(payload?.accessTier || ''),
      status: response.status,
    };

    if (!normalized.allowed && normalized.resetAt) {
      writeBlockedCache(user.uid, normalized.type, normalized);
    } else if (normalized.allowed) {
      clearBlockedCache(user.uid, normalized.type);
    }

    return normalized;
  } catch (error) {
    return {
      ok: false,
      allowed: false,
      code: 'usage_quota_transport_failed',
      error: String(error?.message || 'Unable to check this limit right now.'),
    };
  }
}

export async function checkUsageQuota(type) {
  const user = auth.currentUser;
  const cachedBlock = readBlockedCache(user?.uid || '', type);
  if (cachedBlock) {
    return {
      ok: false,
      allowed: false,
      code: 'usage_quota_cached_block',
      ...cachedBlock,
    };
  }
  return postQuota('checkUsageQuota', { type });
}

export async function reserveUsageQuota(type) {
  return postQuota('reserveUsageQuota', { type });
}

export const usageQuotaApiInternals = {
  clearBlockedCache,
  getFunctionsHttpUrl,
  readBlockedCache,
  writeBlockedCache,
};
