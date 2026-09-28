import type { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, View, useWindowDimensions, type ViewProps } from 'react-native';

import { previewHeroGeometry, previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from './PreviewText';

export function SurfaceCard({ children, style, ...props }: PropsWithChildren<ViewProps>) {
  const theme = usePreviewTheme();
  return (
    <View
      {...props}
      style={[
        styles.surface,
        { backgroundColor: theme.colors.surfaceSection, borderColor: theme.colors.border },
        theme.shadows.subtle,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function HeroCard({ children, style, ...props }: PropsWithChildren<ViewProps>) {
  const theme = usePreviewTheme();
  const { width } = useWindowDimensions();
  const height = width >= previewHeroGeometry.breakpoint ? previewHeroGeometry.wideHeight : previewHeroGeometry.compactHeight;
  return (
    <View
      {...props}
      style={[
        styles.hero,
        { height, backgroundColor: theme.colors.surfaceHero, borderColor: theme.colors.borderStrong },
        theme.shadows.raised,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function SectionCard({
  title,
  subtitle,
  trailing,
  icon,
  children,
  compact = false,
  style,
  ...props
}: PropsWithChildren<ViewProps & { title?: string; subtitle?: string; trailing?: ReactNode; icon?: ReactNode; compact?: boolean }>) {
  const theme = usePreviewTheme();
  return (
    <View
      {...props}
      style={[
        styles.section,
        compact && styles.compactSection,
        { backgroundColor: theme.colors.surfaceSection, borderColor: theme.colors.border },
        style,
      ]}
    >
      {(title || trailing || icon) ? (
        <View style={styles.header}>
          {icon ? <View style={styles.headerIcon}>{icon}</View> : null}
          <View style={styles.headerCopy}>
            {title ? <PreviewText variant="section" style={styles.sectionTitle}>{title}</PreviewText> : null}
            {subtitle ? <PreviewText variant="caption" tone="muted" style={styles.subtitle}>{subtitle}</PreviewText> : null}
          </View>
          {trailing}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  surface: {
    borderWidth: 1,
    borderRadius: 18,
    padding: previewSpacing.md,
  },
  hero: {
    borderWidth: 1,
    borderRadius: 18,
    padding: previewSpacing.md,
    gap: previewSpacing.sm,
    overflow: 'hidden',
  },
  section: {
    borderWidth: 1,
    borderRadius: 18,
    padding: previewSpacing.md,
    gap: previewSpacing.sm,
  },
  compactSection: {
    paddingVertical: previewSpacing.xs,
    paddingHorizontal: previewSpacing.sm,
    gap: previewSpacing.xxs,
  },
  header: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: previewSpacing.xs,
  },
  headerCopy: { flex: 1, gap: 0 },
  headerIcon: { flexShrink: 0 },
  sectionTitle: { fontSize: 17, lineHeight: 22, fontWeight: '700' },
  subtitle: { fontSize: 12, lineHeight: 16 },
});
