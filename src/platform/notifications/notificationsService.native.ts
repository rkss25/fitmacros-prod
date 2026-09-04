import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { NotificationsService } from './notificationsService.contract';

const notificationsService: NotificationsService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'notifications',
    provider: 'expo-notifications',
    mode: 'pending',
    available: false,
    reason: 'Push/local notification SDK wiring is a later native capability and is not installed in this checkpoint.',
  }),
  implementation: null,
});

export default notificationsService;
