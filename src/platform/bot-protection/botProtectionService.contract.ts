import type { PlatformServiceAdapter } from '../serviceAdapter';

export type BotProtectionServiceImplementation = Readonly<{
  getSiteKey: () => string;
  isConfigured: () => boolean;
  ensureScriptLoaded: () => Promise<boolean>;
}>;

export type BotProtectionService = PlatformServiceAdapter<BotProtectionServiceImplementation>;
