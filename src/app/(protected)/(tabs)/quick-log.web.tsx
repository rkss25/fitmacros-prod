import type { ComponentType } from 'react';

import { useProtectedNavigation } from '@/navigation/protected/ProtectedNavigationContext';
import MobileWebScreenFrame from '@/features/protected/web/MobileWebScreenFrame';
import QuickLogScreen from '@/features/quick-log/QuickLogScreen';

const QuickLogScreenWithNavigation = QuickLogScreen as ComponentType<{ onOpenMeals?: () => void }>;

export default function QuickLogWebRoute() {
  const { navigateToTab } = useProtectedNavigation() as { navigateToTab: (tabKey: string) => void };
  return (
    <MobileWebScreenFrame screen="log" title="Log" subtitle="Find food and log it quickly">
      <QuickLogScreenWithNavigation onOpenMeals={() => navigateToTab('templates')} />
    </MobileWebScreenFrame>
  );
}
