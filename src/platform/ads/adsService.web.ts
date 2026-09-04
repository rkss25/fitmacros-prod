import { canLoadLiveAdSense, getAdSenseRuntimeDecision } from '@/lib/ads/adRuntimeGuards';
import {
  buildAdSenseScriptSrc,
  ensureAdSenseScriptLoaded,
  getAdSenseSlotStatus,
  shouldFallbackFromAdSenseSlotStatus,
} from '@/lib/ads/adsense';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { AdsService, AdsServiceImplementation } from './adsService.contract';

const implementation: AdsServiceImplementation = Object.freeze({
  policy: Object.freeze({
    getAdSenseRuntimeDecision,
    canLoadLiveAdSense,
  }),
  provider: Object.freeze({
    buildAdSenseScriptSrc,
    ensureAdSenseScriptLoaded,
    getAdSenseSlotStatus,
    shouldFallbackFromAdSenseSlotStatus,
  }),
});

const adsService: AdsService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'ads',
    provider: 'adsense',
    mode: 'active',
    available: true,
  }),
  implementation,
});

export default adsService;
