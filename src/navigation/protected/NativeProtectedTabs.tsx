import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { typographyTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';

import { primaryProtectedTabs } from './protectedNavigationConfig';

export default function NativeProtectedTabs() {
  const theme = useFitmacrosTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      backBehavior="history"
      initialRouteName="today"
      screenListeners={{
        tabPress: () => {
          void triggerNativeHaptic('selection');
        },
      }}
      screenOptions={{
        freezeOnBlur: true,
        headerShown: false,
        lazy: true,
        popToTopOnBlur: false,
        sceneStyle: {
          backgroundColor: theme.colors.systemBackground,
          paddingLeft: insets.left,
          paddingRight: insets.right,
          paddingTop: insets.top,
        },
        tabBarActiveTintColor: theme.colors.accentStrong,
        tabBarHideOnKeyboard: true,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabelStyle: {
          fontSize: typographyTokens.sizes.micro,
          fontWeight: typographyTokens.weights.semibold,
        },
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.divider,
        },
      }}
    >
      {primaryProtectedTabs.map((tab) => (
        <Tabs.Screen
          key={tab.key}
          name={tab.routeName}
          options={{
            title: tab.label,
            tabBarAccessibilityLabel: `${tab.label} tab`,
          }}
        />
      ))}
    </Tabs>
  );
}
