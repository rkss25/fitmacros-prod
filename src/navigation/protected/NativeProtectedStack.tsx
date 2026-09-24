import { Stack, router, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import ExperienceFrame from '@/features/protected/universal/ExperienceFrame';
import ExperienceSettings from '@/features/protected/universal/ExperienceSettings';
import { useAuthenticatedPalette } from '@/features/protected/design/AuthenticatedPalette';
import { protectedNativeStackScreens } from './protectedNavigationConfig';

export default function NativeProtectedStack() {
  const theme = useFitmacrosTheme();
  const palette = useAuthenticatedPalette();
  const pathname = usePathname() || '/today';
  return <ExperienceFrame pathname={pathname} navigate={path => router.navigate(path as never)} settings={<ExperienceSettings />}>
    <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
    <Stack initialRouteName="(tabs)" screenOptions={{ headerShown: false, gestureEnabled: true, contentStyle: { backgroundColor: palette.canvas } }}>
      <Stack.Screen name="(tabs)" />
      {protectedNativeStackScreens.map(screen => <Stack.Screen key={screen.routeName} name={screen.routeName} options={{ title: screen.label }} />)}
    </Stack>
  </ExperienceFrame>;
}
