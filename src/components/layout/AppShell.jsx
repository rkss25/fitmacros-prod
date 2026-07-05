import { Suspense, lazy, useEffect } from 'react';

import TopNav from './TopNav';
import BottomNav from './BottomNav';
import ContentFrame from './ContentFrame';
import AppScreenSkeleton from '../ui/ScreenSkeletons';
import PremiumPromptProvider from '../premium/PremiumPromptProvider';
import styles from './AppShell.module.css';
import { reportError } from '../../lib/observability/errorReporter';
import { getConnectionProfile, shouldRunPwaHeavyPreload } from '../../lib/pwa/pwaRuntime';
import {
  useActiveTab,
  useActiveTabTransitionDirection,
  useMoreContextScreen,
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
const AdminScreen = lazyWithPreload(() =>
  import('../../features/admin/AdminScreen')
);
const FitmacrosWikiScreen = lazyWithPreload(() =>
  import('../../features/wiki/FitmacrosWikiScreen')
);
const MoreOverlay = lazyWithPreload(() =>
  import('../../features/more/MoreOverlay')
);
const InitialScreenReadinessBoundary = lazyWithPreload(() =>
  import('./InitialScreenReadinessBoundary')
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
  admin: AdminScreen,
  wiki: FitmacrosWikiScreen,
};

const heavyPreloadTabs = new Set(['insights', 'projectionSimulator']);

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
  admin: ['more', 'dashboard'],
  wiki: ['more', 'admin'],
};

function shouldPreloadTab(tabKey, { allowHeavy = true } = {}) {
  if (!tabKey) return false;
  if (allowHeavy) return true;
  return !heavyPreloadTabs.has(tabKey);
}

function preloadLazyModuleSafely(preload, metadata = {}) {
  if (typeof preload !== 'function') {
    return;
  }

  Promise.resolve()
    .then(() => preload())
    .catch((error) => {
      reportError(
        error instanceof Error ? error : new Error(String(error || 'Lazy module preload failed')),
        metadata
      );
    });
}

function preloadScreenSafely(tabKey) {
  preloadLazyModuleSafely(screenByTab[tabKey]?.preload, {
    area: 'navigation',
    action: 'screen_preload_failed',
    tabKey,
  });
}

function preloadMoreOverlaySafely() {
  preloadLazyModuleSafely(MoreOverlay.preload, {
    area: 'navigation',
    action: 'more_overlay_preload_failed',
  });
}

function scheduleBackgroundPreload(task, delay = 0) {
  if (typeof window === 'undefined') {
    task();
    return () => {};
  }

  if (typeof window.requestIdleCallback === 'function') {
    const idleHandle = window.requestIdleCallback(task, { timeout: Math.max(900, delay || 0) });
    return () => window.cancelIdleCallback?.(idleHandle);
  }

  const timeoutHandle = window.setTimeout(task, delay);
  return () => window.clearTimeout(timeoutHandle);
}

export default function AppShell({ forcedTab = null, pathname = null }) {
  const activeTab = useActiveTab();
  const activeTabTransitionDirection = useActiveTabTransitionDirection();
  const moreContextScreen = useMoreContextScreen();
  const resolvedTab = forcedTab ?? activeTab;
  const screenTransitionDirection = forcedTab ? 'neutral' : activeTabTransitionDirection;

  const ActiveScreen = screenByTab[resolvedTab] || DashboardScreen;

  const skeletonScreen = resolvedTab === 'more' && moreContextScreen
    ? moreContextScreen
    : resolvedTab;

  useEffect(() => {
    const connectionProfile = getConnectionProfile();
    const allowHeavyPreload = shouldRunPwaHeavyPreload();
    const preloadTargets = (contextualPreloadTabsByTab[resolvedTab] || []).filter((tabKey) =>
      shouldPreloadTab(tabKey, { allowHeavy: allowHeavyPreload && !connectionProfile.constrained })
    );

    if (!preloadTargets.length) {
      return undefined;
    }

    return scheduleBackgroundPreload(() => {
      preloadTargets.forEach((tabKey) => {
        preloadScreenSafely(tabKey);
      });
    }, 200);
  }, [resolvedTab]);

  useEffect(() => {
    const connectionProfile = getConnectionProfile();

    if (connectionProfile.constrained) {
      return scheduleBackgroundPreload(() => {
        preloadMoreOverlaySafely();
      }, 900);
    }

    const allowHeavyPreload = shouldRunPwaHeavyPreload();
    const allTabs = Object.keys(screenByTab).filter((tabKey) =>
      shouldPreloadTab(tabKey, { allowHeavy: allowHeavyPreload })
    );

    return scheduleBackgroundPreload(() => {
      preloadMoreOverlaySafely();
      allTabs.forEach((tabKey) => {
        preloadScreenSafely(tabKey);
      });
    }, allowHeavyPreload ? 400 : 900);
  }, []);

  return (
    <PremiumPromptProvider>
      <div className={styles.shell}>
        <a href="#main-content" className="fitmacros-skip-nav">
          Skip to main content
        </a>
        <ContentFrame routeKey={pathname || resolvedTab} keepTopNavVisible={resolvedTab === 'wiki'}>
          <TopNav />
          <div
            key={resolvedTab}
            className={styles.screenTransition}
            data-screen-transition-direction={screenTransitionDirection}
          >
            <Suspense fallback={<AppScreenSkeleton screen={skeletonScreen} />}>
              <InitialScreenReadinessBoundary screen={skeletonScreen} routeKey={pathname || resolvedTab}>
                <ActiveScreen key={resolvedTab} />
              </InitialScreenReadinessBoundary>
            </Suspense>
          </div>
        </ContentFrame>

        <Suspense fallback={null}>
          <MoreOverlay />
        </Suspense>

        <BottomNav />
      </div>
    </PremiumPromptProvider>
  );
}
