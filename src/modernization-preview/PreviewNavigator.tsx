import { isPreviewPrimaryRoute } from './navigation/routes';
import { usePreviewState } from './state/PreviewStateProvider';
import type { PreviewDeepRoute } from './state/types';
import PreviewLoginScreen from './screens/PreviewLoginScreen';
import PreviewOnboardingScreen from './screens/PreviewOnboardingScreen';
import PreviewHomeScreen from './screens/PreviewHomeScreen';
import PreviewHistoryScreen from './screens/PreviewHistoryScreen';
import PreviewFoodScreen from './screens/PreviewFoodScreen';
import PreviewInsightsScreen from './screens/PreviewInsightsScreen';
import PreviewMoreScreen from './screens/PreviewMoreScreen';
import PreviewDeepPageScreen from './screens/PreviewDeepPageScreen';

export default function PreviewNavigator() {
  const { state } = usePreviewState();
  if (state.phase === 'login') return <PreviewLoginScreen />;
  if (state.phase === 'onboarding') return <PreviewOnboardingScreen />;

  if (!isPreviewPrimaryRoute(state.route)) {
    return <PreviewDeepPageScreen route={state.route as PreviewDeepRoute} />;
  }

  switch (state.route) {
    case 'history': return <PreviewHistoryScreen />;
    case 'food': return <PreviewFoodScreen />;
    case 'insights': return <PreviewInsightsScreen />;
    case 'more': return <PreviewMoreScreen />;
    case 'home':
    default: return <PreviewHomeScreen />;
  }
}
