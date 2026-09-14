import { postNativeAuthenticatedFunction } from './nativeHttp.native';

export const usageQuotaTypes = Object.freeze({
  mealPhotoEditChange: 'meal_photo_edit_change',
  profilePhotoChange: 'profile_photo_change',
  templateManagement: 'template_management',
  dailyLogManagement: 'daily_log_management',
  foodPhoto: 'food_photo',
  barcode: 'barcode',
  voiceLog: 'voice_log',
});

type UsageQuotaResult = {
  ok: boolean;
  allowed: boolean;
  code: string;
  error: string;
  type: string;
  period: string;
  periodKey: string;
  resetAt: string;
  limit: unknown;
  used: unknown;
  remaining: unknown;
  accessTier: string;
  status?: number;
  retryAfterSeconds?: number;
  retryAfterMs?: number;
};

function normalizeQuotaPayload(
  payload: Record<string, unknown> = {},
  fallbackType = '',
  status?: number,
): UsageQuotaResult {
  return {
    ok: Boolean(payload?.allowed),
    allowed: Boolean(payload?.allowed),
    code: String(payload?.code || ''),
    error: String(payload?.error || ''),
    type: String(payload?.type || fallbackType || ''),
    period: String(payload?.period || ''),
    periodKey: String(payload?.periodKey || ''),
    resetAt: String(payload?.resetAt || ''),
    limit: payload?.limit ?? null,
    used: payload?.used ?? null,
    remaining: payload?.remaining ?? null,
    accessTier: String(payload?.accessTier || ''),
    status,
    retryAfterSeconds: Number(payload?.retryAfterSeconds || 0) || undefined,
    retryAfterMs: Number(payload?.retryAfterMs || 0) || undefined,
  };
}

async function postQuota(functionName: string, type: string): Promise<UsageQuotaResult> {
  try {
    const payload = await postNativeAuthenticatedFunction(functionName, { type });
    return normalizeQuotaPayload(payload, type, 200);
  } catch (caught) {
    const error = caught as Error & {
      code?: string;
      status?: number;
      payload?: Record<string, unknown>;
      retryAfterSeconds?: number;
      retryAfterMs?: number;
    };
    const payload = error?.payload || {};
    return {
      ...normalizeQuotaPayload(payload, type, error?.status),
      ok: false,
      allowed: false,
      code: String(payload?.code || error?.code || 'usage_quota_transport_failed'),
      error: String(payload?.error || error?.message || 'Unable to check this limit right now.'),
      retryAfterSeconds: Number(error?.retryAfterSeconds || payload?.retryAfterSeconds || 0) || undefined,
      retryAfterMs: Number(error?.retryAfterMs || payload?.retryAfterMs || 0) || undefined,
    };
  }
}

export function checkUsageQuota(type: string) {
  return postQuota('checkUsageQuota', String(type || '').trim());
}

export function reserveUsageQuota(type: string) {
  return postQuota('reserveUsageQuota', String(type || '').trim());
}

export const usageQuotaNativeContract = Object.freeze({
  authoritativeOwner: 'firebase-functions',
  localBlockedCache: false,
  requiresNetwork: true,
});
