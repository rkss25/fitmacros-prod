import {
  ensureTurnstileScriptLoaded,
  getTurnstileSiteKey,
  isTurnstileConfiguredOnClient,
} from '@/features/public/lib/publicBotProtection';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type {
  BotProtectionService,
  BotProtectionServiceImplementation,
} from './botProtectionService.contract';

const implementation: BotProtectionServiceImplementation = Object.freeze({
  getSiteKey: getTurnstileSiteKey,
  isConfigured: isTurnstileConfiguredOnClient,
  ensureScriptLoaded: ensureTurnstileScriptLoaded,
});

const botProtectionService: BotProtectionService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'bot-protection',
    provider: 'cloudflare-turnstile',
    mode: 'active',
    available: true,
  }),
  implementation,
});

export default botProtectionService;
