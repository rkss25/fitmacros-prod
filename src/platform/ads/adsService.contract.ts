import type { PlatformServiceAdapter } from '../serviceAdapter';

type AdRuntimeGuardsModule = typeof import('@/lib/ads/adRuntimeGuards');
type AdSenseModule = typeof import('@/lib/ads/adsense');

export type AdsServiceImplementation = Readonly<{
  policy: Pick<AdRuntimeGuardsModule, 'getAdSenseRuntimeDecision' | 'canLoadLiveAdSense'>;
  provider: Pick<AdSenseModule, 'buildAdSenseScriptSrc' | 'ensureAdSenseScriptLoaded' | 'getAdSenseSlotStatus' | 'shouldFallbackFromAdSenseSlotStatus'>;
}>;

export type AdsService = PlatformServiceAdapter<AdsServiceImplementation>;
