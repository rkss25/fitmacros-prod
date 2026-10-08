import { Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { PreviewThemeProvider, usePreviewTheme } from './foundation/PreviewThemeContext';
import { PreviewViewportProvider, usePreviewViewport } from './interaction/viewport/PreviewViewportProvider';
import { PreviewFocusVisibilityProvider } from './interaction/focus/PreviewFocusVisibilityProvider';
import { PreviewStateProvider, usePreviewState } from './state/PreviewStateProvider';
import type { PreviewEntryPoint } from './state/types';
import PreviewNavigator from './PreviewNavigator';
import { PreviewBottomNavMotionProvider } from './components/Shells';
import { PreviewRuntimeProvider } from './PreviewRuntimeContext';
import { PreviewOverlayHost } from './components/PreviewOverlayHost';
import { ToastHost } from './components/Feedback';

export default function PreviewRoot({ onClose, entry = 'login' }: { onClose: () => void; entry?: PreviewEntryPoint }) {
  return (
    <PreviewRuntimeProvider onExit={onClose}>
      <PreviewStateProvider entry={entry}>
        <PreviewThemeRuntime />
      </PreviewStateProvider>
    </PreviewRuntimeProvider>
  );
}

function PreviewThemeRuntime() {
  const { state } = usePreviewState();
  const mode = state.phase === 'login' ? 'light' : state.themeMode;
  const accent = state.phase === 'login' ? 'forest' : state.accent;
  return (
    <PreviewThemeProvider mode={mode} accent={accent}>
      <PreviewViewportProvider>
        <PreviewFocusVisibilityProvider>
          <PreviewSurface />
        </PreviewFocusVisibilityProvider>
      </PreviewViewportProvider>
    </PreviewThemeProvider>
  );
}

function PreviewSurface() {
  const theme = usePreviewTheme();
  const viewport = usePreviewViewport();
  // One stable app coordinate system across layout resize and keyboard focus.
  // The root (not a child screen) owns the baseline so its overflow boundary
  // cannot re-anchor background chrome above the keyboard.
  const baselineHeight = viewport.baseline.height;
  const pagePanCorrection = Platform.OS === 'web'
    ? viewport.pageAnchor.correctionY
    : 0;
  return (
    <View
      nativeID="fitmacros-modernization-preview-root"
      style={[
        styles.root,
        { backgroundColor: theme.colors.canvas },
        baselineHeight > 0 && { height: baselineHeight, flex: 0 },
        pagePanCorrection > 0 && { transform: [{ translateY: pagePanCorrection }] },
      ]}
    >
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <PreviewBottomNavMotionProvider>
        <PreviewNavigator />
      </PreviewBottomNavMotionProvider>
      <PreviewOverlayHost />
      <ToastHost />
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, width: '100%', height: '100%', minHeight: '100%', position: 'relative', overflow: 'hidden' } });
