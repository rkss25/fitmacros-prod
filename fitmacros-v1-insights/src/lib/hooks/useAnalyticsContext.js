import { useEffect, useRef } from 'react';

import {
  setAnalyticsUserContext,
  trackEvent,
} from '../observability/analytics';
import { analyticsEvents } from '../observability/eventCatalog';
import { captureOperationalReadiness } from '../observability/operationalReadiness';
import { captureReleaseReadinessSnapshot } from '../observability/releaseReadiness';
import { captureStartupDiagnostics } from '../observability/startupDiagnostics';

export function getRouteAnalyticsEventForPath(pathname = '/') {
  switch (pathname) {
    case '/login':
      return analyticsEvents.loginViewed;
    case '/today':
      return analyticsEvents.dashboardViewed;
    case '/quick-log':
      return analyticsEvents.quickLogOpened;
    case '/more':
      return analyticsEvents.moreOpened;
    case '/templates':
      return analyticsEvents.templatesViewed;
    case '/profile':
      return analyticsEvents.profileViewed;
    case '/notifications':
      return analyticsEvents.notificationsViewed;
    case '/projection-simulator':
      return analyticsEvents.projectionSimulatorOpened;
    default:
      return null;
  }
}

function getRouteGroup(pathname = '') {
  return pathname.startsWith('/today') || pathname.startsWith('/history') || pathname.startsWith('/quick-log') || pathname.startsWith('/insights') || pathname.startsWith('/more') || pathname.startsWith('/templates') || pathname.startsWith('/profile') || pathname.startsWith('/premium') || pathname.startsWith('/notifications') || pathname.startsWith('/projection-simulator')
    ? 'app'
    : 'public';
}

export default function useAnalyticsContext({
  pathname,
  theme,
  userId,
  plan,
  authReady,
}) {
  const hasTrackedAppOpenedRef = useRef(false);
  const startupSignatureRef = useRef('');
  const lastTrackedPagePathRef = useRef('');
  const lastTrackedRouteEventPathRef = useRef('');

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
    setAnalyticsUserContext({
      userId: userId || null,
      plan,
    });
  }, [userId, plan]);

  useEffect(() => {
    if (!pathname || lastTrackedPagePathRef.current === pathname) {
      return;
    }

    lastTrackedPagePathRef.current = pathname;

    trackEvent(analyticsEvents.pageViewed, {
      pathname,
      authenticated: Boolean(userId),
      routeGroup: getRouteGroup(pathname),
    });
  }, [pathname, userId]);

  useEffect(() => {
    const routeEventName = getRouteAnalyticsEventForPath(pathname);

    if (!pathname || !routeEventName || lastTrackedRouteEventPathRef.current === pathname) {
      return;
    }

    lastTrackedRouteEventPathRef.current = pathname;

    trackEvent(routeEventName, {
      pathname,
    });
  }, [pathname]);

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
