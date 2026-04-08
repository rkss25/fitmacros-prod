import { Suspense, lazy, useEffect, useMemo } from 'react';

import TopNav from './TopNav';
import BottomNav from './BottomNav';
import ContentFrame from './ContentFrame';
import CenteredLoader from '../ui/CenteredLoader';
import { reportError } from '../../lib/observability/errorReporter';
import {
  useActiveTab,
} from '../../stores/uiStore.selectors';

function lazyWithPreload(factory) {
  const Component = lazy(factory);
  Component.preload = factory;
  return Component;
}

const DashboardScreen = lazyWithPreload(() =>
  import('../../features/dashboard/DashboardScreen')
);
const HistoryScreen = lazyWithPreload(() =>
  import('../../features/history/HistoryScreen')
);
const QuickLogScreen = lazyWithPreload(() =>
  import('../../features/quick-log/QuickLogScreen')
);
const InsightsScreen = lazyWithPreload(() =>
  import('../../features/insights/InsightsScreen')
);
const FoodLibraryScreen = lazyWithPreload(() =>
  import('../../features/templates/FoodLibraryScreen')
);
const ProfileScreen = lazyWithPreload(() =>
  import('../../features/profile/ProfileScreen')
);
const ProjectionSimulatorScreen = lazyWithPreload(() =>
  import('../../features/projection/ProjectionSimulatorScreen')
);
const MoreScreen = lazyWithPreload(() =>
  import('../../features/more/MoreScreen')
);
const NotificationsScreen = lazyWithPreload(() =>
  import('../../features/notifications/NotificationsScreen')
);
const PremiumPlansScreen = lazyWithPreload(() =>
  import('../../features/premium/PremiumPlansScreen')
);

const screenByTab = {
  dashboard: DashboardScreen,
  history: HistoryScreen,
  quickLog: QuickLogScreen,
  insights: InsightsScreen,
  more: MoreScreen,
  templates: FoodLibraryScreen,
  profile: ProfileScreen,
  premium: PremiumPlansScreen,
  notifications: NotificationsScreen,
  projectionSimulator: ProjectionSimulatorScreen,
};

const contextualPreloadTabsByTab = {
  dashboard: ['quickLog', 'history'],
  history: ['dashboard', 'quickLog'],
  quickLog: ['dashboard', 'history', 'templates'],
  insights: ['dashboard', 'history', 'projectionSimulator'],
  more: ['profile', 'premium'],
  templates: ['quickLog', 'dashboard'],
  profile: ['more', 'premium'],
  premium: ['more', 'dashboard'],
  notifications: ['more', 'dashboard'],
  projectionSimulator: ['insights', 'dashboard'],
};

function preloadScreenSafely(tabKey) {
  const preload = screenByTab[tabKey]?.preload;

  if (typeof preload !== 'function') {
    return;
  }

  Promise.resolve()
    .then(() => preload())
    .catch((error) => {
      reportError(
        error instanceof Error ? error : new Error(String(error || 'Screen preload failed')),
        {
          area: 'navigation',
          action: 'screen_preload_failed',
          tabKey,
        }
      );
    });
}

export default function AppShell({ forcedTab = null }) {
  const activeTab = useActiveTab();
  const resolvedTab = forcedTab ?? activeTab;

  const ActiveScreen = useMemo(() => {
    return screenByTab[resolvedTab] || DashboardScreen;
  }, [resolvedTab]);

  useEffect(() => {
    const preloadTargets = contextualPreloadTabsByTab[resolvedTab] || [];

    if (!preloadTargets.length) {
      return undefined;
    }

    const preloadScreens = () => {
      preloadTargets.forEach((tabKey) => {
        preloadScreenSafely(tabKey);
      });
    };

    if (typeof window === 'undefined') {
      preloadScreens();
      return undefined;
    }

    if (typeof window.requestIdleCallback === 'function') {
      const idleHandle = window.requestIdleCallback(preloadScreens, {
        timeout: 900,
      });

      return () => {
        window.cancelIdleCallback?.(idleHandle);
      };
    }

    const timeoutHandle = window.setTimeout(preloadScreens, 200);

    return () => {
      window.clearTimeout(timeoutHandle);
    };
  }, [resolvedTab]);

  return (
    <div style={shellStyle}>
      <a href="#main-content" className="fitmacros-skip-nav">
        Skip to main content
      </a>
      <TopNav />

      <ContentFrame>
        <Suspense fallback={<CenteredLoader fullScreen />}>
          <ActiveScreen key={resolvedTab} />
        </Suspense>
      </ContentFrame>

      <BottomNav />
    </div>
  );
}

const shellStyle = {
  minHeight: 'var(--app-height)',
  height: 'var(--app-height)',
  background: 'var(--bg)',
  color: 'var(--text)',
  position: 'relative',
  display: 'grid',
  gridTemplateRows:
    'var(--header-effective-height, var(--header-offset-height)) minmax(0, 1fr) var(--bottom-nav-effective-height, var(--bottom-nav-total-height))',
  overflow: 'clip',
};
