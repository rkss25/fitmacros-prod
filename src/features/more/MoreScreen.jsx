import { renderMoreContextScreen } from '../../legacy-app/moreContextScreens';
import { useUiStore } from '../../stores/uiStore';

export default function MoreScreen() {
  const setActiveTab = useUiStore((state) => state.setActiveTab);
  const openMoreContextScreen = useUiStore((state) => state.openMoreContextScreen);
  const resetMoreContextScreen = useUiStore((state) => state.resetMoreContextScreen);
  const moreContextScreen = useUiStore((state) => state.moreContextScreen);

  return renderMoreContextScreen({
    moreContextScreen,
    openMoreContextScreen,
    resetMoreContextScreen,
    setActiveTab,
  });
}
