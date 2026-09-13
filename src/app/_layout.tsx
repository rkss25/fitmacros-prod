import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FitmacrosThemeProvider } from '@/design/ThemeProvider';
import AuthSessionProvider from '@/runtime/auth/AuthSessionProvider';
import NativeInteractionProvider from '@/runtime/native/NativeInteractionProvider';
import WebPlatformBootstrap from '@/web/pwa/WebPlatformBootstrap';
import NativePlatformBootstrap from '@/runtime/platform/NativePlatformBootstrap';

export default function RootLayout() {
  return (
    <NativeInteractionProvider>
      <SafeAreaProvider>
        <FitmacrosThemeProvider>
          <AuthSessionProvider>
            <WebPlatformBootstrap />
            <NativePlatformBootstrap />
            <Stack screenOptions={{ headerShown: false }} />
          </AuthSessionProvider>
        </FitmacrosThemeProvider>
      </SafeAreaProvider>
    </NativeInteractionProvider>
  );
}
