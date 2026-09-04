import {
  acceptAllConsent,
  canTrackAnalytics,
  canTrackMarketing,
  getConsentState,
  hasUserMadeConsentDecision,
  rejectNonEssentialConsent,
  restoreConsentState,
  saveConsentPreferences,
  subscribeConsent,
} from '@/lib/consent/consentRuntime';
import {
  readStoredConsentState,
  setConsentStorageScope,
  writeStoredConsentState,
} from '@/lib/consent/consentStorage';

import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { ConsentService, ConsentServiceImplementation } from './consentService.contract';

const implementation: ConsentServiceImplementation = Object.freeze({
  runtime: Object.freeze({
    getConsentState,
    subscribeConsent,
    restoreConsentState,
    hasUserMadeConsentDecision,
    canTrackAnalytics,
    canTrackMarketing,
    acceptAllConsent,
    rejectNonEssentialConsent,
    saveConsentPreferences,
  }),
  storage: Object.freeze({
    setConsentStorageScope,
    readStoredConsentState,
    writeStoredConsentState,
  }),
});

const consentService: ConsentService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'consent',
    provider: 'web-consent-runtime',
    mode: 'active',
    available: true,
  }),
  implementation,
});

export default consentService;
