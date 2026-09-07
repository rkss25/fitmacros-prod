import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { BotProtectionService } from './botProtectionService.contract';

const botProtectionService: BotProtectionService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'bot-protection',
    provider: 'turnstile-web-only',
    mode: 'noop',
    available: false,
    reason: 'Cloudflare Turnstile is a browser-only public-submission integration and is intentionally excluded from native bundles.',
  }),
  implementation: null,
});

export default botProtectionService;
