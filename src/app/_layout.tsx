import { Stack, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FitmacrosThemeProvider } from '@/design/ThemeProvider';
import AuthSessionProvider from '@/runtime/auth/AuthSessionProvider';
import NativeInteractionProvider from '@/runtime/native/NativeInteractionProvider';
import WebPlatformBootstrap from '@/web/pwa/WebPlatformBootstrap';
import NativePlatformBootstrap from '@/runtime/platform/NativePlatformBootstrap';
import GlobalViewportRuntime from '@/runtime/viewport/GlobalViewportRuntime';
import GlobalViewportInstrumentation from '@/runtime/viewport/GlobalViewportInstrumentation';

function AppStack() {
  return <Stack screenOptions={{ headerShown: false }} />;
}

function ProductionRuntime() {
  return (
    <FitmacrosThemeProvider>
      <AuthSessionProvider>
        <WebPlatformBootstrap />
        <NativePlatformBootstrap />
        <AppStack />
      </AuthSessionProvider>
    </FitmacrosThemeProvider>
  );
}

export default function RootLayout() {
  const segments = useSegments();
  const modernizationPreview = segments[0] === '(modernization-preview)'
    || (typeof window !== 'undefined' && window.location.pathname === '/modernization');

  return (
    <NativeInteractionProvider>
      <SafeAreaProvider>
        <GlobalViewportRuntime />
        <GlobalViewportInstrumentation />
        {modernizationPreview ? <AppStack /> : <ProductionRuntime />}
      </SafeAreaProvider>
    </NativeInteractionProvider>
  );
}
