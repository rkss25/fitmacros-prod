import type { ComponentType } from 'react';

import { useProtectedNavigation } from '@/navigation/protected/ProtectedNavigationContext';
import MobileWebScreenFrame from '@/features/protected/web/MobileWebScreenFrame';
import DashboardScreen from '@/features/dashboard/DashboardScreen';

const DashboardScreenWithNavigation = DashboardScreen as ComponentType<{ onAddFood?: () => void }>;

export default function TodayWebRoute() {
  const { navigateToTab } = useProtectedNavigation() as { navigateToTab: (tabKey: string) => void };
  return (
    <MobileWebScreenFrame screen="today" title="Today" subtitle="Your daily nutrition">
      <DashboardScreenWithNavigation onAddFood={() => navigateToTab('quickLog')} />
    </MobileWebScreenFrame>
  );
}
