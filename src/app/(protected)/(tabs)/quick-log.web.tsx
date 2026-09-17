import { useProtectedNavigation } from '@/navigation/protected/ProtectedNavigationContext';
import MobileWebScreenFrame from '@/features/protected/web/MobileWebScreenFrame';
import QuickLogScreen from '@/features/quick-log/QuickLogScreen';

export default function QuickLogWebRoute() {
  const { navigateToTab } = useProtectedNavigation();
  return (
    <MobileWebScreenFrame screen="log" title="Log" subtitle="Find food and log it quickly">
      <QuickLogScreen onOpenMeals={() => navigateToTab('templates')} />
    </MobileWebScreenFrame>
  );
}
