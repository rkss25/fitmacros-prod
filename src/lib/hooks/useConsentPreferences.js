import { useEffect, useSyncExternalStore } from 'react';

import {
  acceptAllConsent,
  getConsentState,
  hasUserMadeConsentDecision,
  rejectNonEssentialConsent,
  restoreConsentState,
  saveConsentPreferences,
  subscribeConsent,
} from '../consent/consentRuntime';
import { setConsentStorageScope } from '../consent/consentStorage';
import { useAuthUser } from '../../stores/authStore.selectors';

export default function useConsentPreferences() {
  const user = useAuthUser();
  const consentState = useSyncExternalStore(subscribeConsent, getConsentState, getConsentState);

  useEffect(() => {
    setConsentStorageScope(user?.uid || 'guest');
    restoreConsentState();
  }, [user?.uid]);

  return {
    consent: consentState,
    hasDecision: hasUserMadeConsentDecision(),
    acceptAll: acceptAllConsent,
    rejectNonEssential: rejectNonEssentialConsent,
    savePreferences: saveConsentPreferences,
  };
}
