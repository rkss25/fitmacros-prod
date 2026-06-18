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
import { useProfileRecord } from '../../stores/profileStore.selectors';
import { saveUserPreferences } from '../firebase/profileRepo';

export default function useConsentPreferences() {
  const user = useAuthUser();
  const profile = useProfileRecord();
  const consentState = useSyncExternalStore(subscribeConsent, getConsentState, getConsentState);
  const userId = String(user?.uid || '').trim();
  const savedConsent = profile?.preferences?.consent || null;

  useEffect(() => {
    setConsentStorageScope(userId || 'guest');
    restoreConsentState(savedConsent?.hasInteracted ? savedConsent : null);
  }, [savedConsent, userId]);

  function persistConsent(nextState) {
    if (!userId) {
      return;
    }

    void saveUserPreferences(userId, {
      consent: {
        analytics: Boolean(nextState?.analytics),
        marketing: Boolean(nextState?.marketing),
        hasInteracted: Boolean(nextState?.hasInteracted),
        updatedAt:
          typeof nextState?.updatedAt === 'number' && Number.isFinite(nextState.updatedAt)
            ? nextState.updatedAt
            : Date.now(),
      },
    });
  }

  function handleAcceptAll() {
    const nextState = acceptAllConsent();
    persistConsent(nextState);
    return nextState;
  }

  function handleRejectNonEssential() {
    const nextState = rejectNonEssentialConsent();
    persistConsent(nextState);
    return nextState;
  }

  function handleSavePreferences(preferences) {
    const nextState = saveConsentPreferences(preferences);
    persistConsent(nextState);
    return nextState;
  }

  return {
    consent: consentState,
    hasDecision: hasUserMadeConsentDecision(),
    acceptAll: handleAcceptAll,
    rejectNonEssential: handleRejectNonEssential,
    savePreferences: handleSavePreferences,
  };
}
