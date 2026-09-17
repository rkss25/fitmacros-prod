import MobileWebScreenFrame from '@/features/protected/web/MobileWebScreenFrame';
import PremiumPlansScreen from '@/features/premium/PremiumPlansScreen';

export default function PremiumWebRoute() {
  return <MobileWebScreenFrame screen="premium"><PremiumPlansScreen /></MobileWebScreenFrame>;
}
