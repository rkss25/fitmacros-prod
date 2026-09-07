import {
  clearAnalyticsUserContext,
  initAnalyticsRuntime,
  getAnalyticsUserContext,
  getTrackedEvents,
  setAnalyticsUserContext,
  trackEvent,
} from '@/lib/observability/analytics';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { AnalyticsService, AnalyticsServiceImplementation } from './analyticsService.contract';

const implementation: AnalyticsServiceImplementation = Object.freeze({
  initAnalyticsRuntime,
  setAnalyticsUserContext,
  clearAnalyticsUserContext,
  trackEvent,
  getTrackedEvents,
  getAnalyticsUserContext,
});

const analyticsService: AnalyticsService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'analytics',
    provider: 'ga4-web',
    mode: 'active',
    available: true,
  }),
  implementation,
});

export default analyticsService;
