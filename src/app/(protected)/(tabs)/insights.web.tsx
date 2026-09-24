import MobileWebScreenFrame from '@/features/protected/web/MobileWebScreenFrame';
import InsightsScreen from '@/features/insights/InsightsScreen';

export default function InsightsWebRoute() {
  return (
    <MobileWebScreenFrame screen="insights" title="Insights" subtitle="Understand your trends">
      <InsightsScreen />
    </MobileWebScreenFrame>
  );
}
