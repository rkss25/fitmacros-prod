import type { PlatformServiceAdapter } from '../serviceAdapter';

export type NotificationsServiceImplementation = Readonly<{
  getPermissionStatus(): Promise<'granted' | 'denied' | 'undetermined' | 'unsupported'>;
}>;

export type NotificationsService = PlatformServiceAdapter<NotificationsServiceImplementation>;
