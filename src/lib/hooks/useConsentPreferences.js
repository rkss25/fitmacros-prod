import { useSyncExternalStore } from 'react';

import {
  acceptAllConsent,
  getConsentState,
  hasUserMadeConsentDecision,
  rejectNonEssentialConsent,
  saveConsentPreferences,
  subscribeConsent,
} from '../consent/consentRuntime';

export default function useConsentPreferences() {
  const consentState = useSyncExternalStore(subscribeConsent, getConsentState, getConsentState);

  return {
    consent: consentState,
    hasDecision: hasUserMadeConsentDecision(),
    acceptAll: acceptAllConsent,
    rejectNonEssential: rejectNonEssentialConsent,
    savePreferences: saveConsentPreferences,
  };
}
