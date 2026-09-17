import MobileWebScreenFrame from '@/features/protected/web/MobileWebScreenFrame';
import PwaInstallHelpScreen from '@/features/more/PwaInstallHelpScreen';

export default function InstallAppWebRoute() {
  return <MobileWebScreenFrame screen="install"><PwaInstallHelpScreen /></MobileWebScreenFrame>;
}
