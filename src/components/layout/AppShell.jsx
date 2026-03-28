import { Suspense, lazy, useEffect, useMemo } from 'react';

import TopNav from './TopNav';
import BottomNav from './BottomNav';
import ContentFrame from './ContentFrame';
import CenteredLoader from '../ui/CenteredLoader';
import {
  useActiveTab,
  useIsMobileComposerActive,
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

export default function AppShell({ forcedTab = null }) {
  const activeTab = useActiveTab();
  const isMobileComposerActive = useIsMobileComposerActive();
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
        screenByTab[tabKey]?.preload?.();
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
    <div
      style={isMobileComposerActive ? composerActiveShellStyle : shellStyle}
      data-mobile-composer-active={isMobileComposerActive ? 'true' : 'false'}
    >
      <TopNav hidden={isMobileComposerActive} />

      <ContentFrame navHidden={isMobileComposerActive}>
        <Suspense fallback={<CenteredLoader fullScreen />}>
          <ActiveScreen key={resolvedTab} />
        </Suspense>
      </ContentFrame>

      <BottomNav hidden={isMobileComposerActive} />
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

const composerActiveShellStyle = {
  ...shellStyle,
  gridTemplateRows: '0px minmax(0, 1fr) 0px',
};
