import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FitmacrosThemeProvider } from '@/design/ThemeProvider';
import AuthSessionProvider from '@/runtime/auth/AuthSessionProvider';
import WebPlatformBootstrap from '@/web/pwa/WebPlatformBootstrap';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <FitmacrosThemeProvider>
        <AuthSessionProvider>
          <WebPlatformBootstrap />
          <Stack screenOptions={{ headerShown: false }} />
        </AuthSessionProvider>
      </FitmacrosThemeProvider>
    </SafeAreaProvider>
  );
}
