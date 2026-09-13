import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { NotificationsService } from './notificationsService.contract';

const notificationsService: NotificationsService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({ service: 'notifications', provider: 'web-notification-noop', mode: 'noop', available: false, reason: 'Native push/local notification service is not used by Web/PWA.' }),
  implementation: null,
});
export default notificationsService;
