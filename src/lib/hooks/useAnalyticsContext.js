import { useEffect, useRef } from 'react';

import {
  setAnalyticsUserContext,
  trackEvent,
} from '../observability/analytics';
import { analyticsEvents } from '../observability/eventCatalog';
import { captureOperationalReadiness } from '../observability/operationalReadiness';
import { captureReleaseReadinessSnapshot } from '../observability/releaseReadiness';
import { captureStartupDiagnostics } from '../observability/startupDiagnostics';

export default function useAnalyticsContext({
  pathname,
  theme,
  userId,
  plan,
  authReady,
}) {
  const hasTrackedAppOpenedRef = useRef(false);
  const startupSignatureRef = useRef('');

  useEffect(() => {
    if (hasTrackedAppOpenedRef.current) {
      return;
    }

    trackEvent(analyticsEvents.appOpened, {
      pathname,
    });
    hasTrackedAppOpenedRef.current = true;
  }, [pathname]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    trackEvent(analyticsEvents.pageViewed, {
      pathname,
      authenticated: Boolean(userId),
    });
  }, [pathname, userId]);

  useEffect(() => {
    setAnalyticsUserContext({
      userId: userId || null,
      plan,
    });
  }, [userId, plan]);

  useEffect(() => {
    if (!authReady) {
      return;
    }

    const startupSignature = `${Boolean(userId)}:${userId || 'guest'}`;
    if (startupSignatureRef.current === startupSignature) {
      return;
    }

    startupSignatureRef.current = startupSignature;

    const startupContext = {
      authenticated: Boolean(userId),
      pathname,
    };

    captureReleaseReadinessSnapshot(startupContext);
    captureStartupDiagnostics(startupContext);
    captureOperationalReadiness(startupContext);
  }, [authReady, userId, pathname]);
}
