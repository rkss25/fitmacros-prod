import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { previewLayout, previewRadii, previewSpacing } from '../foundation/tokens';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import { PreviewText } from './PreviewText';
import { Button, DismissButton } from './Button';

export function AppStateView({ state, title, message, onRetry }: { state: 'loading' | 'empty' | 'error'; title?: string; message?: string; onRetry?: () => void }) {
  const theme = usePreviewTheme();
  const Info = previewIcons.info;
  return (
    <View style={[styles.stateView, { backgroundColor: theme.colors.surfaceSoft, borderColor: theme.colors.border }]}>
      {state === 'loading' ? <ActivityIndicator color={theme.accent.foreground} /> : <Info size={24} color={state === 'error' ? theme.status.error : theme.accent.foreground} />}
      <PreviewText variant="section">{title || (state === 'loading' ? 'Loading' : state === 'empty' ? 'Nothing here yet' : 'Something went wrong')}</PreviewText>
      <PreviewText variant="detail" tone="muted" style={styles.center}>{message || (state === 'loading' ? 'Loading your data…' : state === 'empty' ? 'There are no records to show yet.' : 'Something went wrong. Please try again.')}</PreviewText>
      {state === 'error' && onRetry ? <Button variant="secondary" size="small" onPress={onRetry}>Retry</Button> : null}
    </View>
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
  const color = state.toast.tone === 'error' ? theme.status.error : state.toast.tone === 'info' ? theme.status.info : theme.status.success;
  const StatusIcon = state.toast.tone === 'success' ? previewIcons.check : previewIcons.info;
  const top = state.phase === 'authenticated' ? insets.top + previewLayout.topNavHeight + 8 : insets.top + previewSpacing.sm;
  return (
    <View pointerEvents="box-none" style={[styles.toastHost, { top }]}>
      <View accessibilityLiveRegion="polite" accessibilityRole="alert" style={[styles.toast, { backgroundColor: theme.colors.surfaceRaised, borderColor: theme.colors.border }, theme.shadows.raised]}>
        <View style={[styles.toastStatus, { backgroundColor: `${color}1A` }]}>
          <StatusIcon size={18} color={color} />
        </View>
        <PreviewText variant="detail" style={styles.toastText}>{state.toast.message}</PreviewText>
        <DismissButton label="Dismiss notification" onPress={() => dispatch({ type: 'CLEAR_TOAST' })} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stateView: { borderWidth: 1, borderRadius: previewRadii.card, padding: previewSpacing.lg, alignItems: 'center', gap: previewSpacing.xs },
  center: { textAlign: 'center', maxWidth: 420 },
  toastHost: { position: 'absolute', left: 0, right: 0, zIndex: 8000, alignItems: 'center', paddingHorizontal: previewSpacing.md },
  toast: { width: '100%', maxWidth: 520, minHeight: 58, borderWidth: StyleSheet.hairlineWidth, borderRadius: previewRadii.card, flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs, paddingLeft: previewSpacing.sm, paddingRight: 6, paddingVertical: 6 },
  toastStatus: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  toastText: { flex: 1, minWidth: 0 },
});
