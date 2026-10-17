import type { ComponentProps } from 'react';
import { Text, StyleSheet } from 'react-native';

import { previewTypography } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';

type NativeTextProps = ComponentProps<typeof Text>;
export type PreviewTextVariant = 'caption' | 'detail' | 'body' | 'label' | 'section' | 'itemTitle' | 'modalTitle' | 'dialogTitle' | 'title' | 'hero';

export function PreviewText({
  variant = 'body',
  tone = 'primary',
  style,
  ...props
}: NativeTextProps & { variant?: PreviewTextVariant; tone?: 'primary' | 'muted' | 'accent' | 'danger' }) {
  const theme = usePreviewTheme();
  const color = tone === 'accent'
    ? theme.accent.foreground
    : tone === 'danger'
      ? theme.status.error
      : tone === 'muted'
        ? theme.colors.textMuted
        : theme.colors.text;

  return <Text {...props} style={[styles.base, styles[variant], { color }, style]} />;
}

const styles = StyleSheet.create({
  base: { fontFamily: undefined },
  caption: { fontSize: previewTypography.size.caption, lineHeight: previewTypography.lineHeight.caption, fontWeight: previewTypography.weight.medium },
  detail: { fontSize: previewTypography.size.detail, lineHeight: previewTypography.lineHeight.detail, fontWeight: previewTypography.weight.regular },
  body: { fontSize: previewTypography.size.body, lineHeight: previewTypography.lineHeight.body, fontWeight: previewTypography.weight.regular },
  label: { fontSize: previewTypography.size.label, lineHeight: previewTypography.lineHeight.label, fontWeight: previewTypography.weight.semibold },
  section: { fontSize: previewTypography.size.section, lineHeight: previewTypography.lineHeight.section, fontWeight: previewTypography.weight.semibold },
  itemTitle: { fontSize: previewTypography.size.itemTitle, lineHeight: previewTypography.lineHeight.itemTitle, fontWeight: previewTypography.weight.bold },
  modalTitle: { fontSize: previewTypography.size.modalTitle, lineHeight: previewTypography.lineHeight.modalTitle, fontWeight: previewTypography.weight.semibold },
  dialogTitle: { fontSize: previewTypography.size.dialogTitle, lineHeight: previewTypography.lineHeight.dialogTitle, fontWeight: previewTypography.weight.semibold },
  title: { fontSize: previewTypography.size.title, lineHeight: previewTypography.lineHeight.title, fontWeight: previewTypography.weight.bold },
  hero: { fontSize: previewTypography.size.hero, lineHeight: previewTypography.lineHeight.hero, fontWeight: previewTypography.weight.bold },
});
