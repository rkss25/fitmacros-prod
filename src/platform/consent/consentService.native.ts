import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { ConsentService } from './consentService.contract';

const consentService: ConsentService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'consent',
    provider: 'native-consent-pending',
    mode: 'pending',
    available: false,
    reason: 'Native consent storage/presentation is intentionally deferred; browser cookie/localStorage wording and mechanisms are not copied into native.',
  }),
  implementation: null,
});

export default consentService;
