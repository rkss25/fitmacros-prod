import { postNativeAuthenticatedFunction } from './nativeHttp.native';

export async function syncMyAutoLogNow({ templateId = '' }: { templateId?: string } = {}) {
  try {
    const payload = await postNativeAuthenticatedFunction('syncMyAutoLogNow', { templateId });
    return { ok: true, payload };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to sync auto-log right now.';
    return { ok: false, error: message };
  }
}
