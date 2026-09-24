import { useProtectedNavigation } from '@/navigation/protected/ProtectedNavigationContext';
import MobileWebScreenFrame from '@/features/protected/web/MobileWebScreenFrame';
import DashboardScreen from '@/features/dashboard/DashboardScreen';

export default function TodayWebRoute() {
  const { navigateToTab } = useProtectedNavigation();
  return (
    <MobileWebScreenFrame screen="today" title="Today" subtitle="Your daily nutrition">
      <DashboardScreen onAddFood={() => navigateToTab('quickLog')} />
    </MobileWebScreenFrame>
  );
}
