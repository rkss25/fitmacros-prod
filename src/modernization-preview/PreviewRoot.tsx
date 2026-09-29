import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { PreviewThemeProvider, usePreviewTheme } from './foundation/PreviewThemeContext';
import { resolveTodayPeriod } from './foundation/todayScenes';
import { PreviewStateProvider, usePreviewState } from './state/PreviewStateProvider';
import type { PreviewPhase } from './state/types';
import PreviewNavigator from './PreviewNavigator';
import { ClosePreviewControl } from './components/Shells';
import { PreviewOverlayHost } from './components/PreviewOverlayHost';
import { ToastHost } from './components/Feedback';

export default function PreviewRoot({ onClose, initialPhase = 'login' }: { onClose: () => void; initialPhase?: PreviewPhase }) {
  return (
    <PreviewStateProvider initialPhase={initialPhase}>
      <PreviewThemeRuntime onClose={onClose} />
    </PreviewStateProvider>
  );
}

function PreviewThemeRuntime({ onClose }: { onClose: () => void }) {
  const { state } = usePreviewState();
  const mode = state.phase === 'login' ? 'light' : state.themeMode;
  const accent = state.phase === 'login' ? 'forest' : state.accent;
  return (
    <PreviewThemeProvider mode={mode} accent={accent}>
      <PreviewSurface onClose={onClose} />
    </PreviewThemeProvider>
  );
}

function PreviewSurface({ onClose }: { onClose: () => void }) {
  const theme = usePreviewTheme();
  const { state } = usePreviewState();
  const immersiveToday = state.phase === 'authenticated' && state.route === 'home';
  const todayPeriod = immersiveToday ? resolveTodayPeriod() : null;
  const statusBarStyle = immersiveToday ? (todayPeriod === 'evening' ? 'light' : 'dark') : (theme.mode === 'dark' ? 'light' : 'dark');
  return (
    <View style={[styles.root, { backgroundColor: theme.colors.canvas }]}>
      <StatusBar style={statusBarStyle} />
      <PreviewNavigator />
      <PreviewOverlayHost />
      <ToastHost />
      <ClosePreviewControl onClose={onClose} />
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, position: 'relative', overflow: 'hidden' } });
