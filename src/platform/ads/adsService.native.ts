import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { AdsService } from './adsService.contract';

const adsService: AdsService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'ads',
    provider: 'admob',
    mode: 'pending',
    available: false,
    reason: 'AdMob is a later explicitly authorized native ads phase; AdSense browser code is intentionally excluded from native bundles.',
  }),
  implementation: null,
});

export default adsService;
