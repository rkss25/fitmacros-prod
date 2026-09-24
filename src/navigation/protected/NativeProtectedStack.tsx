import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { typographyTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';

import NativeMoreMenu from './NativeMoreMenu';
import { protectedNativeStackScreens } from './protectedNavigationConfig';

export default function NativeProtectedStack() {
  const theme = useFitmacrosTheme();
  const insets = useSafeAreaInsets();

  return (
    <>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        initialRouteName="(tabs)"
        screenOptions={{
          animation: 'default',
          contentStyle: {
            backgroundColor: theme.semantic.canvas,
          },
          gestureEnabled: true,
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: theme.semantic.canvas,
          },
          headerTintColor: theme.colors.text,
          headerRight: () => <NativeMoreMenu />,
          headerTitleStyle: {
            fontSize: typographyTokens.sizes.navigationTitle,
            fontWeight: typographyTokens.weights.semibold,
          },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'fitmacros' }} />
        {protectedNativeStackScreens.map((screen) => (
          <Stack.Screen
            key={screen.routeName}
            name={screen.routeName}
            options={{
              contentStyle: {
                backgroundColor: theme.semantic.canvas,
                paddingBottom: insets.bottom,
                paddingLeft: insets.left,
                paddingRight: insets.right,
              },
              title: screen.label,
            }}
          />
        ))}
      </Stack>
    </>
  );
}
