import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { hydrateDevicePreferences } from '@/platform/storage/devicePreferences';
import { useUiStore } from '@/stores/uiStore';
import { getInitialTheme, getInitialAccent, getInitialDashboardLogExpanded, getInitialDashboardHighlightWidgets, getInitialDashboardHeroWidgets } from '@/stores/uiStore.helpers';
let hydrated = false;
export default function PreferenceHydration({ children }) {
  const [ready, setReady] = useState(hydrated);
  useEffect(() => {
    let active = true;
    hydrateDevicePreferences().then(() => {
      if (!hydrated) {
        useUiStore.setState({ theme: getInitialTheme(), accent: getInitialAccent(), dashboardLogExpanded: getInitialDashboardLogExpanded(), dashboardHighlightWidgets: getInitialDashboardHighlightWidgets(), dashboardHeroWidgets: getInitialDashboardHeroWidgets() });
        hydrated = true;
      }
      if (active) setReady(true);
    });
    return () => { active = false; };
  }, []);
  return ready ? children : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator accessibilityLabel="Loading preferences" /></View>;
}
