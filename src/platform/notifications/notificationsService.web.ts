import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { NotificationsService, NotificationsServiceImplementation } from './notificationsService.contract';

const implementation: NotificationsServiceImplementation = Object.freeze({
  async getPermissionStatus() {
    if (typeof globalThis.Notification === 'undefined') return 'unsupported';
    if (globalThis.Notification.permission === 'granted') return 'granted';
    if (globalThis.Notification.permission === 'denied') return 'denied';
    return 'undetermined';
  },
});

const notificationsService: NotificationsService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'notifications',
    provider: 'web-notification-capability',
    mode: 'active',
    available: typeof globalThis.Notification !== 'undefined',
    reason: typeof globalThis.Notification === 'undefined' ? 'Browser Notification API is unavailable in this runtime.' : '',
  }),
  implementation,
});

export default notificationsService;
