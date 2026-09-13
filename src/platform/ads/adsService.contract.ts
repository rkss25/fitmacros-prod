import type { PlatformServiceAdapter } from '../serviceAdapter';

type AdRuntimeGuardsModule = typeof import('@/lib/ads/adRuntimeGuards');
type AdSenseModule = typeof import('@/lib/ads/adsense');

export type NativeAdsReadiness = Readonly<{
  ready: boolean;
  canRequestAds: boolean;
  personalized: boolean;
  reason: string;
}>;

export type AdsServiceImplementation = Readonly<{
  policy?: Pick<AdRuntimeGuardsModule, 'getAdSenseRuntimeDecision' | 'canLoadLiveAdSense'>;
  provider?: Pick<AdSenseModule, 'buildAdSenseScriptSrc' | 'ensureAdSenseScriptLoaded' | 'getAdSenseSlotStatus' | 'shouldFallbackFromAdSenseSlotStatus'>;
  native?: Readonly<{
    ensureReady(marketingConsent: boolean): Promise<NativeAdsReadiness>;
    getReadiness(): NativeAdsReadiness;
  }>;
}>;

export type AdsService = PlatformServiceAdapter<AdsServiceImplementation>;
