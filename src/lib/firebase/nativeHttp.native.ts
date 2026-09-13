import { getAuth } from '@react-native-firebase/auth';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const DEFAULT_FIREBASE_PROJECT_ID = 'fitmacros-219b1';
const DEFAULT_FUNCTIONS_REGION = 'us-central1';

function readExtraValue(key: string, fallback = ''): string {
  return String(Constants.expoConfig?.extra?.[key] ?? fallback).trim();
}

export function getNativeFunctionsHttpUrl(functionName: string): string {
  const projectId = readExtraValue('firebaseProjectId', DEFAULT_FIREBASE_PROJECT_ID);
  const region = readExtraValue('firebaseFunctionsRegion', DEFAULT_FUNCTIONS_REGION);
  return `https://${region}-${projectId}.cloudfunctions.net/${functionName}`;
}

export async function postNativeAuthenticatedFunction(
  functionName: string,
  body: Record<string, unknown> = {},
): Promise<Record<string, unknown>> {
  const user = getAuth().currentUser;

  if (!user) {
    const error = new Error('Sign in to continue.') as Error & { code?: string };
    error.code = 'native_function_auth_required';
    throw error;
  }

  const response = await fetch(getNativeFunctionsHttpUrl(functionName), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${await user.getIdToken()}`,
    },
    body: JSON.stringify({
      platform: Platform.OS,
      ...(body || {}),
    }),
  });

  const payload = await response.json().catch(() => ({})) as Record<string, unknown>;
  if (!response.ok || payload?.ok === false) {
    const error = new Error(
      String(payload?.error || 'Unable to complete this request right now.'),
    ) as Error & {
      code?: string;
      status?: number;
      payload?: Record<string, unknown>;
      retryAfterSeconds?: number;
      retryAfterMs?: number;
    };
    error.code = String(payload?.code || 'native_function_request_failed');
    error.status = response.status;
    error.payload = payload;
    error.retryAfterSeconds = Number(payload?.retryAfterSeconds || 0);
    error.retryAfterMs = Number(payload?.retryAfterMs || 0);
    throw error;
  }

  return payload;
}
