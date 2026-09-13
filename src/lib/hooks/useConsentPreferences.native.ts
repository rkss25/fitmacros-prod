import { useEffect, useRef, useSyncExternalStore } from 'react';

import {
  acceptAllConsent,
  getConsentState,
  hasUserMadeConsentDecision,
  rejectNonEssentialConsent,
  restoreConsentState,
  saveConsentPreferences,
  subscribeConsent,
} from '@/lib/consent/consentRuntime';
import { CONSENT_STORAGE_KEY, normalizeConsentState } from '@/lib/consent/consentTypes';
import { saveUserPreferences } from '@/lib/firebase/profileRepo.native';
import storageService from '@/platform/storage/storageService.native';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useProfileStore } from '@/stores/profileStore';

function getStorageKey(scope: string) {
  return `${CONSENT_STORAGE_KEY}:${scope || 'guest'}`;
}

export default function useConsentPreferences() {
  const session = useAuthSession();
  const profileRecord = useProfileStore((state) => state.profile);
  const consentState = useSyncExternalStore(subscribeConsent, getConsentState, getConsentState);
  const restoreGeneration = useRef(0);
  const userId = String(session.user?.uid || '').trim();
  const scope = userId || 'guest';
  const savedConsent = profileRecord?.preferences?.consent || null;

  useEffect(() => {
    const generation = restoreGeneration.current + 1;
    restoreGeneration.current = generation;
    let active = true;

    async function restore() {
      if (savedConsent?.hasInteracted) {
        restoreConsentState(savedConsent);
        await storageService.implementation?.setItem(
          getStorageKey(scope),
          JSON.stringify(normalizeConsentState(savedConsent)),
        );
        return;
      }

      const raw = await storageService.implementation?.getItem(getStorageKey(scope));
      if (!active || restoreGeneration.current !== generation) return;

      if (!raw) {
        restoreConsentState(null);
        return;
      }

      try {
        restoreConsentState(JSON.parse(raw));
      } catch {
        await storageService.implementation?.removeItem(getStorageKey(scope));
        restoreConsentState(null);
      }
    }

    void restore();
    return () => {
      active = false;
    };
  }, [savedConsent, scope]);

  async function persistConsent(nextState: ReturnType<typeof normalizeConsentState>) {
    await storageService.implementation?.setItem(getStorageKey(scope), JSON.stringify(nextState));
    if (userId) {
      await saveUserPreferences(userId, { consent: nextState });
    }
  }

  function handleAcceptAll() {
    const nextState = acceptAllConsent();
    void persistConsent(nextState);
    return nextState;
  }

  function handleRejectNonEssential() {
    const nextState = rejectNonEssentialConsent();
    void persistConsent(nextState);
    return nextState;
  }

  function handleSavePreferences(preferences: { analytics?: boolean; marketing?: boolean }) {
    const nextState = saveConsentPreferences(preferences);
    void persistConsent(nextState);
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
