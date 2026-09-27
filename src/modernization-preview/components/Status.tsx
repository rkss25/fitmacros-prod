import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { previewRadii, previewSpacing } from '../foundation/tokens';
import { previewIcons } from '../foundation/icons';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from './PreviewText';

export type PreviewBadgeTone = 'accent' | 'neutral' | 'success' | 'warning' | 'error' | 'info';

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: PreviewBadgeTone;
}) {
  const theme = usePreviewTheme();
  const palette = tone === 'accent'
    ? { background: theme.accent.surface, foreground: theme.accent.foreground }
    : tone === 'success'
      ? { background: `${theme.status.success}1F`, foreground: theme.status.success }
      : tone === 'warning'
        ? { background: `${theme.status.warning}1F`, foreground: theme.status.warning }
        : tone === 'error'
          ? { background: `${theme.status.error}1F`, foreground: theme.status.error }
          : tone === 'info'
            ? { background: `${theme.status.info}1F`, foreground: theme.status.info }
            : { background: theme.colors.surfaceSecondary, foreground: theme.colors.textMuted };

  return (
    <View style={[styles.badge, { backgroundColor: palette.background }]}>
      <PreviewText variant="caption" style={{ color: palette.foreground }}>{children}</PreviewText>
    </View>
  );
}

export type AsyncActionStatus = 'idle' | 'loading' | 'success' | 'error';

export function AsyncActionState({
  status,
  idle,
  loading = 'Working…',
  success = 'Complete',
  error = 'Something went wrong',
}: {
  status: AsyncActionStatus;
  idle?: ReactNode;
  loading?: string;
  success?: string;
  error?: string;
}) {
  const theme = usePreviewTheme();
  if (status === 'idle') return idle ? <>{idle}</> : null;

  const Icon = status === 'loading' ? previewIcons.loading : status === 'success' ? previewIcons.check : previewIcons.info;
  const color = status === 'loading' ? theme.accent.foreground : status === 'success' ? theme.status.success : theme.status.error;
  const label = status === 'loading' ? loading : status === 'success' ? success : error;

  return (
    <View accessibilityRole="status" accessibilityLiveRegion="polite" style={[styles.asyncState, { borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceSoft }]}> 
      <Icon size={18} color={color} />
      <PreviewText variant="detail" style={{ color }}>{label}</PreviewText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minHeight: 24,
    borderRadius: previewRadii.pill,
    paddingHorizontal: previewSpacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  asyncState: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: previewRadii.md,
    paddingHorizontal: previewSpacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: previewSpacing.xs,
  },
});
