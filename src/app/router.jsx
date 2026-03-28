import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import DashboardScreen from '../features/dashboard/DashboardScreen';

const HistoryScreen = lazy(() => import('../features/history/HistoryScreen'));
const QuickLogScreen = lazy(() => import('../features/quick-log/QuickLogScreen'));
const InsightsScreen = lazy(() => import('../features/insights/InsightsScreen'));
const FoodLibraryScreen = lazy(() => import('../features/templates/FoodLibraryScreen'));
const ProfileScreen = lazy(() => import('../features/profile/ProfileScreen'));
const ProjectionSimulatorScreen = lazy(() =>
  import('../features/projection/ProjectionSimulatorScreen')
);
const MoreScreen = lazy(() => import('../features/more/MoreScreen'));
const NotificationsScreen = lazy(() =>
  import('../features/notifications/NotificationsScreen')
);
const PremiumPlansScreen = lazy(() =>
  import('../features/premium/PremiumPlansScreen')
);
const AboutScreen = lazy(() => import('../features/public/AboutScreen'));
const CareersScreen = lazy(() => import('../features/public/CareersScreen'));
const ContactScreen = lazy(() => import('../features/public/ContactScreen'));
const FaqScreen = lazy(() => import('../features/public/FaqScreen'));
const SupportCenterScreen = lazy(() =>
  import('../features/public/SupportCenterScreen')
);
const TroubleshootingScreen = lazy(() =>
  import('../features/public/TroubleshootingScreen')
);
const DeleteAccountScreen = lazy(() =>
  import('../features/public/DeleteAccountScreen')
);
const StatusScreen = lazy(() => import('../features/public/StatusScreen'));
const TermsScreen = lazy(() => import('../features/legal/TermsScreen'));
const PrivacyScreen = lazy(() => import('../features/legal/PrivacyScreen'));

export function AppShellRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/today" replace />} />
      <Route path="/today" element={<DashboardScreen />} />
      <Route path="/history" element={<HistoryScreen />} />
      <Route path="/quick-log" element={<QuickLogScreen />} />
      <Route path="/insights" element={<InsightsScreen />} />
      <Route path="/more" element={<MoreScreen />} />
      <Route path="/templates" element={<FoodLibraryScreen />} />
      <Route path="/profile" element={<ProfileScreen />} />
      <Route path="/premium" element={<PremiumPlansScreen />} />
      <Route path="/notifications" element={<NotificationsScreen />} />
      <Route
        path="/projection-simulator"
        element={<ProjectionSimulatorScreen />}
      />
      <Route path="/about" element={<AboutScreen />} />
      <Route path="/careers" element={<CareersScreen />} />
      <Route path="/contact" element={<ContactScreen />} />
      <Route path="/faq" element={<FaqScreen />} />
      <Route path="/support" element={<SupportCenterScreen />} />
      <Route path="/troubleshooting" element={<TroubleshootingScreen />} />
      <Route path="/delete-account" element={<DeleteAccountScreen />} />
      <Route path="/status" element={<StatusScreen />} />
      <Route path="/terms" element={<TermsScreen />} />
      <Route path="/privacy" element={<PrivacyScreen />} />
      <Route path="*" element={<Navigate to="/today" replace />} />
    </Routes>
  );
}
