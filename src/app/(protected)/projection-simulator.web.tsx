import MobileWebScreenFrame from '@/features/protected/web/MobileWebScreenFrame';
import ProjectionSimulatorScreen from '@/features/projection/ProjectionSimulatorScreen';

export default function ProjectionSimulatorWebRoute() {
  return <MobileWebScreenFrame screen="projection"><ProjectionSimulatorScreen /></MobileWebScreenFrame>;
}
