import {
  captureObservabilityRecord,
  initSentryObservability,
  isSentryConfigured,
  isSentryEnabled,
} from '@/lib/observability/sentry';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type {
  ObservabilityService,
  ObservabilityServiceImplementation,
} from './observabilityService.contract';

const implementation: ObservabilityServiceImplementation = Object.freeze({
  initialize: initSentryObservability,
  isConfigured: isSentryConfigured,
  isEnabled: isSentryEnabled,
  captureRecord: captureObservabilityRecord,
});

const observabilityService: ObservabilityService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'observability',
    provider: 'sentry-web',
    mode: 'active',
    available: true,
  }),
  implementation,
});

export default observabilityService;
