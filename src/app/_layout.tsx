import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import WebPlatformBootstrap from '@/web/pwa/WebPlatformBootstrap';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <WebPlatformBootstrap />
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaProvider>
  );
}
