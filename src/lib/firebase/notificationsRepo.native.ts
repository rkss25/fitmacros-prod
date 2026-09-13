import storageService from '@/platform/storage/storageService.native';
import type { NativeNotificationPreferences, } from '@/platform/notifications/nativeNotificationModel';
import { normalizeNativeNotificationPreferences } from '@/platform/notifications/nativeNotificationModel';
import notificationsService from '@/platform/notifications/notificationsService.native';
import { postNativeAuthenticatedFunction } from './nativeHttp.native';

const TOKEN_DOC_ID_KEY = 'fitmacros.notifications.registrationId';

export async function getNativeNotificationPreferences(): Promise<NativeNotificationPreferences> {
  const payload = await postNativeAuthenticatedFunction('getNativeNotificationPreferences', {}) as { preferences?: Partial<NativeNotificationPreferences> };
  return normalizeNativeNotificationPreferences(payload?.preferences);
}

export async function saveNativeNotificationPreferences(preferences: NativeNotificationPreferences): Promise<NativeNotificationPreferences> {
  const normalized = normalizeNativeNotificationPreferences(preferences);
  const payload = await postNativeAuthenticatedFunction('saveNativeNotificationPreferences', { preferences: normalized }) as { preferences?: Partial<NativeNotificationPreferences> };
  return normalizeNativeNotificationPreferences(payload?.preferences || normalized);
}

export async function registerCurrentNativePushToken(): Promise<string | null> {
  const registration = await notificationsService.implementation?.getPushRegistration();
  if (!registration) return null;
  const payload = await postNativeAuthenticatedFunction('registerNativePushToken', registration) as { registrationId?: string };
  const registrationId = String(payload?.registrationId || '').trim();
  if (registrationId) await storageService.implementation?.setItem(TOKEN_DOC_ID_KEY, registrationId);
  return registrationId || null;
}

export async function unregisterCurrentNativePushToken(): Promise<void> {
  const registrationId = String(await storageService.implementation?.getItem(TOKEN_DOC_ID_KEY) || '').trim();
  if (!registrationId) return;
  await postNativeAuthenticatedFunction('unregisterNativePushToken', { registrationId }).catch(() => null);
  await storageService.implementation?.removeItem(TOKEN_DOC_ID_KEY);
}
