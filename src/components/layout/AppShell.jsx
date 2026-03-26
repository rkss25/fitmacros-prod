import { Suspense, lazy, useEffect } from 'react';

import DashboardScreen from '../../features/dashboard/DashboardScreen';
import CenteredLoader from '../ui/CenteredLoader';
import TopNav from './TopNav';
import BottomNav from './BottomNav';
import ContentFrame from './ContentFrame';
import { useActiveTab } from '../../stores/uiStore.selectors';

const HistoryScreen = lazy(() =>
  import('../../features/history/HistoryScreen')
);
const QuickLogScreen = lazy(() =>
  import('../../features/quick-log/QuickLogScreen')
);
const InsightsScreen = lazy(() =>
  import('../../features/insights/InsightsScreen')
);
const FoodLibraryScreen = lazy(() =>
  import('../../features/templates/FoodLibraryScreen')
);
const ProfileScreen = lazy(() =>
  import('../../features/profile/ProfileScreen')
);
const ProjectionSimulatorScreen = lazy(() =>
  import('../../features/projection/ProjectionSimulatorScreen')
);
const MoreScreen = lazy(() => import('../../features/more/MoreScreen'));
const NotificationsScreen = lazy(() =>
  import('../../features/notifications/NotificationsScreen')
);
const PremiumPlansScreen = lazy(() =>
  import('../../features/premium/PremiumPlansScreen')
);
const AboutScreen = lazy(() => import('../../features/public/AboutScreen'));
const CareersScreen = lazy(() => import('../../features/public/CareersScreen'));
const ContactScreen = lazy(() => import('../../features/public/ContactScreen'));
const FaqScreen = lazy(() => import('../../features/public/FaqScreen'));
const SupportCenterScreen = lazy(() =>
  import('../../features/public/SupportCenterScreen')
);
const TroubleshootingScreen = lazy(() =>
  import('../../features/public/TroubleshootingScreen')
);
const DeleteAccountScreen = lazy(() =>
  import('../../features/public/DeleteAccountScreen')
);
const StatusScreen = lazy(() => import('../../features/public/StatusScreen'));
const TermsScreen = lazy(() => import('../../features/legal/TermsScreen'));
const PrivacyScreen = lazy(() => import('../../features/legal/PrivacyScreen'));

const screenMap = {
  dashboard: DashboardScreen,
  history: HistoryScreen,
  quickLog: QuickLogScreen,
  insights: InsightsScreen,
  templates: FoodLibraryScreen,
  profile: ProfileScreen,
  projectionSimulator: ProjectionSimulatorScreen,
  more: MoreScreen,
  notifications: NotificationsScreen,
  premium: PremiumPlansScreen,
  about: AboutScreen,
  careers: CareersScreen,
  contact: ContactScreen,
  faq: FaqScreen,
  support: SupportCenterScreen,
  troubleshooting: TroubleshootingScreen,
  deleteAccount: DeleteAccountScreen,
  status: StatusScreen,
  terms: TermsScreen,
  privacy: PrivacyScreen,
};

const preloaders = {
  history: () => import('../../features/history/HistoryScreen'),
  quickLog: () => import('../../features/quick-log/QuickLogScreen'),
  insights: () => import('../../features/insights/InsightsScreen'),
  templates: () => import('../../features/templates/FoodLibraryScreen'),
  profile: () => import('../../features/profile/ProfileScreen'),
  projectionSimulator: () =>
    import('../../features/projection/ProjectionSimulatorScreen'),
  more: () => import('../../features/more/MoreScreen'),
  notifications: () =>
    import('../../features/notifications/NotificationsScreen'),
  premium: () => import('../../features/premium/PremiumPlansScreen'),
  about: () => import('../../features/public/AboutScreen'),
  careers: () => import('../../features/public/CareersScreen'),
  contact: () => import('../../features/public/ContactScreen'),
  faq: () => import('../../features/public/FaqScreen'),
  support: () => import('../../features/public/SupportCenterScreen'),
  troubleshooting: () => import('../../features/public/TroubleshootingScreen'),
  deleteAccount: () => import('../../features/public/DeleteAccountScreen'),
  status: () => import('../../features/public/StatusScreen'),
  terms: () => import('../../features/legal/TermsScreen'),
  privacy: () => import('../../features/legal/PrivacyScreen'),
};

export default function AppShell({ forcedTab = null }) {
  const activeTab = useActiveTab();
  const resolvedTab = forcedTab ?? activeTab;
  const ActiveScreen = screenMap[resolvedTab] || DashboardScreen;

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const preloadScreens = () => {
      Object.values(preloaders).forEach((preload) => {
        preload().catch(() => {});
      });
    };

    if (typeof window.requestIdleCallback === 'function') {
      const callbackId = window.requestIdleCallback(preloadScreens, {
        timeout: 1200,
      });
      return () => window.cancelIdleCallback?.(callbackId);
    }

    const timeoutId = window.setTimeout(preloadScreens, 600);
    return () => window.clearTimeout(timeoutId);
  }, []);

  return (
    <div style={shellStyle}>
      <TopNav />

      <ContentFrame>
        <Suspense
          fallback={<CenteredLoader fullScreen={false} minHeight={220} />}
        >
          <ActiveScreen />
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
