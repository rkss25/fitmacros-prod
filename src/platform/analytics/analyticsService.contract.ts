import type { PlatformServiceAdapter } from '../serviceAdapter';

type LegacyAnalyticsModule = typeof import('@/lib/observability/analytics');

export type AnalyticsServiceImplementation = Pick<
  LegacyAnalyticsModule,
  | 'setAnalyticsUserContext'
  | 'clearAnalyticsUserContext'
  | 'trackEvent'
  | 'getTrackedEvents'
  | 'getAnalyticsUserContext'
>;

export type AnalyticsService = PlatformServiceAdapter<AnalyticsServiceImplementation>;
