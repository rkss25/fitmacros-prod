import { postNativeAuthenticatedFunction } from './nativeHttp.native';

export async function submitFeedback(payload: Record<string, unknown>) {
  try {
    const result = await postNativeAuthenticatedFunction('submitFeedback', payload);
    return {
      ok: true,
      message: String(result?.message || 'Feedback sent.').trim(),
      error: '',
    };
  } catch (error) {
    return {
      ok: false,
      message: '',
      error: String((error as Error | null)?.message || 'Unable to send feedback right now.'),
    };
  }
}

export async function submitContactInquiry(payload: Record<string, unknown>) {
  // Contact remains a public-web flow because its bot-protection contract is web specific.
  return {
    ok: false,
    message: '',
    error: 'Contact inquiries are available from fitmacros.app.',
    payload,
  };
}
