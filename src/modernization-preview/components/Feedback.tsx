import { useEffect } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { previewRadii, previewSpacing } from '../foundation/tokens';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import { PreviewText } from './PreviewText';
import { Button } from './Button';

export function AppStateView({ state, title, message, onRetry }: { state: 'loading' | 'empty' | 'error'; title?: string; message?: string; onRetry?: () => void }) {
  const theme = usePreviewTheme();
  const Info = previewIcons.info;
  return (
    <View style={[styles.stateView, { backgroundColor: theme.colors.surfaceSoft, borderColor: theme.colors.border }]}>
      {state === 'loading' ? <ActivityIndicator color={theme.accent.foreground} /> : <Info size={24} color={state === 'error' ? theme.status.error : theme.accent.foreground} />}
      <PreviewText variant="section">{title || (state === 'loading' ? 'Loading' : state === 'empty' ? 'Nothing here yet' : 'Something went wrong')}</PreviewText>
      <PreviewText variant="detail" tone="muted" style={styles.center}>{message || (state === 'loading' ? 'Keeping the layout stable while Preview data loads.' : state === 'empty' ? 'This fixture intentionally has no records.' : 'This is a recoverable Preview error state.')}</PreviewText>
      {state === 'error' && onRetry ? <Button variant="secondary" size="small" onPress={onRetry}>Retry</Button> : null}
    </View>
  );
}

export function ToastHost() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  useEffect(() => {
    if (!state.toast) return undefined;
    const timer = setTimeout(() => dispatch({ type: 'CLEAR_TOAST' }), 2800);
    return () => clearTimeout(timer);
  }, [dispatch, state.toast]);
  if (!state.toast) return null;
  const color = state.toast.tone === 'error' ? theme.status.error : state.toast.tone === 'info' ? theme.status.info : theme.status.success;
  return (
    <Pressable accessibilityRole="alert" onPress={() => dispatch({ type: 'CLEAR_TOAST' })} style={[styles.toast, { backgroundColor: theme.colors.surfaceRaised, borderColor: color }, theme.shadows.raised]}>
      <View style={[styles.toastDot, { backgroundColor: color }]} />
      <PreviewText variant="detail" style={styles.toastText}>{state.toast.message}</PreviewText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stateView: { borderWidth: 1, borderRadius: previewRadii.card, padding: previewSpacing.lg, alignItems: 'center', gap: previewSpacing.xs },
  center: { textAlign: 'center', maxWidth: 420 },
  toast: { position: 'absolute', left: previewSpacing.md, right: previewSpacing.md, bottom: 104, zIndex: 8000, maxWidth: 520, alignSelf: 'center', borderWidth: 1, borderRadius: previewRadii.md, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs, paddingHorizontal: previewSpacing.sm },
  toastDot: { width: 8, height: 8, borderRadius: 4 },
  toastText: { flex: 1 },
});
