import { postNativeAuthenticatedFunction } from './nativeHttp.native';

export async function requestWelcomeEmailAfterOnboarding() {
  try {
    const result = await postNativeAuthenticatedFunction('sendWelcomeEmail', {
      source: 'onboarding_completion',
    });
    return {
      ok: true,
      message: String(result?.message || 'Welcome email sent.').trim(),
      error: '',
    };
  } catch (error) {
    return {
      ok: false,
      message: '',
      error: String((error as Error | null)?.message || 'Unable to send the welcome email right now.'),
    };
  }
}

export default { requestWelcomeEmailAfterOnboarding };
