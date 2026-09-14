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
});

const consentService: ConsentService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({
    service: 'consent',
    provider: 'shared-consent-runtime-native-persistence',
    mode: 'active',
    available: true,
    reason: 'Native persistence remains owned by useConsentPreferences.native through AsyncStorage plus the shared Firestore preference contract; this adapter exposes the same consent runtime without creating a second state or storage owner.',
  }),
  implementation,
});

export default consentService;
