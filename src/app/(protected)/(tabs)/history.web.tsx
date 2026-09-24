import MobileWebScreenFrame from '@/features/protected/web/MobileWebScreenFrame';
import HistoryScreen from '@/features/history/HistoryScreen';

export default function HistoryWebRoute() {
  return (
    <MobileWebScreenFrame screen="history" title="History" subtitle="Review your progress">
      <HistoryScreen />
    </MobileWebScreenFrame>
  );
}
