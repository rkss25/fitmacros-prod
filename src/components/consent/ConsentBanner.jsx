import { useEffect, useRef, useState } from 'react';

import Button from '../ui/Button';
import BottomComposer from '../ui/BottomComposer';
import useConsentPreferences from '../../lib/hooks/useConsentPreferences';
import { useAuthUser } from '../../stores/authStore.selectors';
import { useProfileRecord } from '../../stores/profileStore.selectors';
import { hasLoggedAtLeastNFoodEntries } from '../../lib/firebase/dailyLogRepo';
import ConsentPreferencesSheet from './ConsentPreferencesSheet';

import styles from './ConsentBanner.module.css';

const CONSENT_DELAY_MS = 30000;
const CONSENT_MIN_LOGGED_FOODS = 5;
const SESSION_KEY_PREFIX = 'fitmacros-consent-delay-run';

function getSessionCheckKey(userId) {
  return `${SESSION_KEY_PREFIX}:${String(userId || 'guest').trim() || 'guest'}`;
}

function hasSessionCheckRun(userId) {
  if (typeof window === 'undefined' || !window.sessionStorage) {
    return false;
  }

  try {
    return window.sessionStorage.getItem(getSessionCheckKey(userId)) === '1';
  } catch {
    return false;
  }
}

function markSessionCheckRun(userId) {
  if (typeof window === 'undefined' || !window.sessionStorage) {
    return false;
  }

  try {
    window.sessionStorage.setItem(getSessionCheckKey(userId), '1');
    return true;
  } catch {
    return false;
  }
}

export default function ConsentBanner() {
  const { hasDecision, acceptAll, rejectNonEssential } = useConsentPreferences();
  const user = useAuthUser();
  const profile = useProfileRecord();
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [eligibilityState, setEligibilityState] = useState('idle');
  const timerRef = useRef(null);
  const requestIdRef = useRef(0);

  const userId = String(user?.uid || '').trim();
  const isOnboardingComplete = Boolean(profile?.onboardingCompleted);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      requestIdRef.current += 1;
    };
  }, []);

  useEffect(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    requestIdRef.current += 1;
    const requestId = requestIdRef.current;

    if (!userId || hasDecision || !isOnboardingComplete) {
      setEligibilityState('ineligible');
      setPreferencesOpen(false);
      return undefined;
    }

    if (hasSessionCheckRun(userId)) {
      setEligibilityState('ineligible');
      return undefined;
    }

    setEligibilityState('waiting');

    timerRef.current = window.setTimeout(async () => {
      timerRef.current = null;

      if (requestId !== requestIdRef.current) {
        return;
      }

      if (hasDecision) {
        markSessionCheckRun(userId);
        setEligibilityState('ineligible');
        return;
      }

      setEligibilityState('checking');

      try {
        const eligible = await hasLoggedAtLeastNFoodEntries(userId, CONSENT_MIN_LOGGED_FOODS);

        if (requestId !== requestIdRef.current) {
          return;
        }

        markSessionCheckRun(userId);
        setEligibilityState(eligible ? 'eligible' : 'ineligible');
      } catch {
        if (requestId !== requestIdRef.current) {
          return;
        }

        markSessionCheckRun(userId);
        setEligibilityState('ineligible');
      }
    }, CONSENT_DELAY_MS);

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [hasDecision, isOnboardingComplete, userId]);

  if (!userId || hasDecision || eligibilityState !== 'eligible') {
    return null;
  }

  return (
    <>
      <BottomComposer
        open
        onClose={() => {}}
        title="Cookie preferences"
        subtitle="Choose which non-essential analytics and advertising technologies fitmacros may use on this device."
        variant="compact"
        width="460px"
        zIndex={1180}
        showCloseButton={false}
        footer={
          <div className={styles.actions}>
            <Button variant="bordered" size="small" shape="rounded" onClick={() => setPreferencesOpen(true)}>
              Manage
            </Button>
            <Button variant="bordered" onClick={rejectNonEssential} size="small" shape="rounded">
              Reject
            </Button>
            <Button variant="bordered" onClick={acceptAll} size="small" shape="rounded">
              Accept
            </Button>
          </div>
        }
      >
        <div className={styles.content} role="region" aria-label="Cookie consent banner">
          <div className={styles.copyBlock}>
            <div className={styles.title}>Optional analytics and ads are off by default</div>
            <p className={styles.body}>
              fitmacros only enables non-essential analytics and sponsored placements after you choose. Necessary storage stays on so the web app can work reliably.
            </p>
          </div>
        </div>
      </BottomComposer>

      <ConsentPreferencesSheet open={preferencesOpen} onClose={() => setPreferencesOpen(false)} />
    </>
  );
}
