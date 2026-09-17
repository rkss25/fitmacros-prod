import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { typographyTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';

import NativeMoreMenu from './NativeMoreMenu';
import NativeTabIcon, { type NativeTabIconName } from './NativeTabIcon';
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
        headerShown: true,
        headerShadowVisible: false,
        headerStyle: { backgroundColor: theme.semantic.canvas },
        headerTintColor: theme.colors.text,
        headerTitleStyle: {
          fontSize: typographyTokens.sizes.navigationTitle,
          fontWeight: typographyTokens.weights.semibold,
        },
        headerRight: () => <NativeMoreMenu />,
        lazy: true,
        popToTopOnBlur: false,
        sceneStyle: {
          backgroundColor: theme.semantic.canvas,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
        tabBarActiveTintColor: theme.colors.accentStrong,
        tabBarHideOnKeyboard: true,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabelStyle: {
          fontSize: typographyTokens.sizes.tabLabel,
          fontWeight: typographyTokens.weights.semibold,
        },
        tabBarStyle: {
          backgroundColor: theme.semantic.groupSurface,
          borderTopColor: theme.semantic.separator,
          minHeight: 56 + insets.bottom,
          paddingTop: 4,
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
            tabBarIcon: ({ color, size }) => (
              <NativeTabIcon name={tab.icon as NativeTabIconName} color={color} size={Math.min(size, 22)} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
