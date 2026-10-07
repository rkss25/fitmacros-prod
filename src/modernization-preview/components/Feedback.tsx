import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { previewLayout, previewMetricColors, previewSpacing } from '../foundation/tokens';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import { PreviewText } from './PreviewText';
import { Button } from './Button';
import { PreviewSurface } from './PreviewSurface';

export function AppStateView({ state, title, message, onRetry }: { state: 'loading' | 'empty' | 'error'; title?: string; message?: string; onRetry?: () => void }) {
  const theme = usePreviewTheme();
  const Info = previewIcons.info;
  return (
    <PreviewSurface
      variant="primary"
      accessibilityRole={state === 'error' ? 'alert' : undefined}
      accessibilityLiveRegion={state === 'error' ? 'polite' : 'none'}
      style={styles.stateView}
    >
      {state === 'loading' ? <ActivityIndicator color={theme.accent.foreground} /> : <Info size={24} color={state === 'error' ? theme.status.error : theme.accent.foreground} />}
      <PreviewText variant="section">{title || (state === 'loading' ? 'Loading' : state === 'empty' ? 'Nothing here yet' : 'Something went wrong')}</PreviewText>
      <PreviewText variant="detail" tone="muted" style={styles.center}>{message || (state === 'loading' ? 'Loading your data…' : state === 'empty' ? 'There are no records to show yet.' : 'Something went wrong. Please try again.')}</PreviewText>
      {state === 'error' && onRetry ? <Button variant="secondary" size="small" onPress={onRetry}>Retry</Button> : null}
    </PreviewSurface>
  );
}

export function ToastHost() {
  const theme = usePreviewTheme();
  const insets = useSafeAreaInsets();
  const { state, dispatch } = usePreviewState();
  useEffect(() => {
    if (!state.toast) return undefined;
    const timer = setTimeout(() => dispatch({ type: 'CLEAR_TOAST' }), 2800);
    return () => clearTimeout(timer);
  }, [dispatch, state.toast]);
  if (!state.toast) return null;
  const color = state.toast.tone === 'error'
    ? theme.status.error
    : state.toast.tone === 'warning'
      ? previewMetricColors.fats
      : theme.status.success;
  const StatusIcon = state.toast.tone === 'error'
    ? previewIcons.close
    : state.toast.tone === 'warning'
      ? previewIcons.warning
      : previewIcons.check;
  const top = state.phase === 'authenticated' ? insets.top + previewLayout.topNavHeight + 8 : insets.top + previewSpacing.sm;
  return (
    <View pointerEvents="box-none" style={[styles.toastHost, { top }]}>
      <PreviewSurface accessibilityLiveRegion="polite" accessibilityRole="alert" variant="floating" style={styles.toast}>
        <View style={[styles.toastStatus, { backgroundColor: color }]}>
          <StatusIcon size={17} color="#FFFFFF" strokeWidth={2.5} />
        </View>
        <PreviewText variant="label" numberOfLines={1} style={styles.toastText}>{state.toast.message}</PreviewText>
      </PreviewSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  stateView: { padding: previewSpacing.lg, alignItems: 'center', gap: previewSpacing.xs },
  center: { textAlign: 'center', maxWidth: 420 },
  toastHost: { position: 'absolute', left: 0, right: 0, zIndex: 8000, alignItems: 'center', paddingHorizontal: previewSpacing.md },
  toast: { width: '100%', maxWidth: 420, height: 54, flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs, paddingHorizontal: previewSpacing.sm, paddingVertical: 0 },
  toastStatus: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  toastText: { flex: 1, minWidth: 0 },
});
