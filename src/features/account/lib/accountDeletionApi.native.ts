import { postNativeAuthenticatedFunction } from '@/lib/firebase/nativeHttp.native';

type AccountLifecycleResult = {
  ok: boolean;
  error?: string;
  code?: string;
  status?: string | number;
  mode?: string;
  expiresAtMs?: number;
  deletedAtMs?: number;
  retryAfterSeconds?: number;
  retryAfterMs?: number;
  [key: string]: unknown;
};

async function postAccountDeletion(
  functionName: string,
  body: Record<string, unknown> = {},
): Promise<AccountLifecycleResult> {
  try {
    const payload = await postNativeAuthenticatedFunction(functionName, body);
    return { ok: true, ...payload };
  } catch (caught) {
    const error = caught as Error & {
      code?: string;
      status?: number;
      payload?: Record<string, unknown>;
      retryAfterSeconds?: number;
      retryAfterMs?: number;
    };
    return {
      ok: false,
      error: String(error?.payload?.error || error?.message || 'Unable to complete this request right now.'),
      code: String(error?.payload?.code || error?.code || 'account_lifecycle_request_failed'),
      status: error?.status,
      retryAfterSeconds: Number(error?.retryAfterSeconds || error?.payload?.retryAfterSeconds || 0) || undefined,
      retryAfterMs: Number(error?.retryAfterMs || error?.payload?.retryAfterMs || 0) || undefined,
    };
  }
}

export function getAccountDeletionStatus() {
  return postAccountDeletion('getAccountDeletionStatus');
}

export function requestAccountDeletion(mode: string) {
  return postAccountDeletion('requestAccountDeletion', { mode: String(mode || '').trim() });
}

export function restoreAccountDeletion() {
  return postAccountDeletion('restoreAccountDeletion');
}

export const nativeAccountLifecycleContract = Object.freeze({
  authoritativeOwner: 'firebase-functions',
  requiresNetwork: true,
  modes: Object.freeze(['grace', 'immediate']),
});
