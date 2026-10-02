import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { PreviewThemeProvider, usePreviewTheme } from './foundation/PreviewThemeContext';
import { PreviewStateProvider, usePreviewState } from './state/PreviewStateProvider';
import type { PreviewEntryPoint } from './state/types';
import PreviewNavigator from './PreviewNavigator';
import { ClosePreviewControl, PreviewBottomNavMotionProvider } from './components/Shells';
import { PreviewOverlayHost } from './components/PreviewOverlayHost';
import { ToastHost } from './components/Feedback';

export default function PreviewRoot({ onClose, entry = 'login' }: { onClose: () => void; entry?: PreviewEntryPoint }) {
  return (
    <PreviewStateProvider entry={entry}>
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
  return (
    <View nativeID="fitmacros-modernization-preview-root" style={[styles.root, { backgroundColor: theme.colors.canvas }]}>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <PreviewBottomNavMotionProvider>
        <PreviewNavigator />
      </PreviewBottomNavMotionProvider>
      <PreviewOverlayHost />
      <ToastHost />
      <ClosePreviewControl onClose={onClose} />
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, width: '100%', height: '100%', minHeight: '100%', position: 'relative', overflow: 'hidden' } });
