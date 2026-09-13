import type { PlatformServiceAdapter } from '../serviceAdapter';
import type { NativeNotificationPreferences } from './nativeNotificationModel';

export type NativeNotificationRegistration = Readonly<{
  expoPushToken: string;
  nativeDeviceToken: string;
  platform: string;
}>;

export type NotificationsServiceImplementation = Readonly<{
  getPermissionStatus(): Promise<'granted' | 'denied' | 'undetermined' | 'unsupported'>;
  requestPermission(): Promise<'granted' | 'denied' | 'undetermined' | 'unsupported'>;
  initializeRuntime(): (() => void) | undefined;
  scheduleDailyReminder(preferences: NativeNotificationPreferences): Promise<string | null>;
  cancelDailyReminder(): Promise<void>;
  getPushRegistration(): Promise<NativeNotificationRegistration | null>;
  openSettings(): Promise<void>;
}>;

export type NotificationsService = PlatformServiceAdapter<NotificationsServiceImplementation>;
