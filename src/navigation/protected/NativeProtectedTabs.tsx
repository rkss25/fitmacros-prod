import { Tabs } from 'expo-router';
import { useAuthenticatedPalette } from '@/features/protected/design/AuthenticatedPalette';
import { primaryProtectedTabs } from './protectedNavigationConfig';

// Expo owns route state and history. ExperienceFrame owns the shared visible
// navigation, including routes that are not physically in this route group.
export default function NativeProtectedTabs() {
  const p = useAuthenticatedPalette();
  return <Tabs backBehavior="history" initialRouteName="today" tabBar={() => null} screenOptions={{ headerShown: false, lazy: true, freezeOnBlur: true, sceneStyle: { backgroundColor: p.canvas } }}>
    {primaryProtectedTabs.map(tab => <Tabs.Screen key={tab.key} name={tab.routeName} options={{ title: tab.label }} />)}
  </Tabs>;
}
