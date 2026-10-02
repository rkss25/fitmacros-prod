import type { PropsWithChildren, ReactNode } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions, type ViewProps, type ViewStyle } from 'react-native';

import { previewHeroGeometry, previewHomeHeroGeometry, previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { CountPill } from './Controls';
import { IconStage } from './IconStage';
import { PreviewText } from './PreviewText';
import { hexToRgba } from '../foundation/material';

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

export function HeroCard({
  children,
  style,
  geometry = 'standard',
  ...props
}: PropsWithChildren<ViewProps & { geometry?: 'standard' | 'home' }>) {
  const theme = usePreviewTheme();
  const { width } = useWindowDimensions();
  const contract = geometry === 'home' ? previewHomeHeroGeometry : previewHeroGeometry;
  const height = width >= contract.breakpoint ? contract.wideHeight : contract.compactHeight;
  const homeShadow = Platform.OS === 'web'
    ? { boxShadow: `0px 4px 10px rgba(30, 67, 52, ${theme.mode === 'dark' ? 0.04 : 0.055})` }
    : {
        shadowColor: theme.mode === 'dark' ? '#000000' : '#1E4334',
        shadowOpacity: theme.mode === 'dark' ? 0.04 : 0.055,
        shadowRadius: 9,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
      };
  const homeSurfaceStyle = Platform.OS === 'web'
    ? ({
        backgroundColor: theme.colors.surfaceHero,
        backgroundImage: [
          `radial-gradient(circle at 0% 0%, ${hexToRgba(theme.accent.base, theme.mode === 'dark' ? 0.028 : 0.18)} 0%, transparent 58%)`,
          `radial-gradient(circle at 100% 100%, ${theme.mode === 'dark' ? 'rgba(83, 139, 178, 0.028)' : 'rgba(173, 221, 252, 0.38)'} 0%, transparent 60%)`,
        ].join(', '),
      } as unknown as ViewStyle)
    : { backgroundColor: theme.colors.surfaceHero };

  if (geometry === 'home') {
    return (
      <View
        {...props}
        style={[
          styles.homeHeroFrame,
          { height, backgroundColor: theme.colors.surfaceHero },
          homeShadow,
        ]}
      >
        <View style={[styles.hero, styles.homeHero, homeSurfaceStyle, { height: '100%', borderWidth: 0 }, style]}>
          {children}
        </View>
      </View>
    );
  }

  return (
    <View
      {...props}
      style={[
        styles.hero,
        {
          height,
          backgroundColor: theme.colors.surfaceHero,
          borderColor: theme.colors.borderStrong,
          borderWidth: 1,
        },
        theme.shadows.raised,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function SectionHeading({
  title,
  icon,
  count,
  countTone = 'neutral',
  animateCount = false,
}: {
  title: string;
  icon?: ReactNode;
  count?: number;
  countTone?: 'accent' | 'neutral';
  animateCount?: boolean;
}) {
  return <View style={styles.headingLeading}>
    {icon ? <View style={styles.headerIcon}><IconStage size={22}>{icon}</IconStage></View> : null}
    <PreviewText variant="section" style={styles.sectionTitle}>{title}</PreviewText>
    {typeof count === 'number' ? <CountPill tone={countTone} animateChanges={animateCount}>{count}</CountPill> : null}
  </View>;
}

/** Shared list/expandable header geometry. Trailing controls stay fixed while count/title content changes. */
export function SectionHeader({
  title,
  subtitle,
  count,
  trailing,
  icon,
  countTone = 'neutral',
  animateCount = false,
}: {
  title: string;
  subtitle?: string;
  count?: number;
  trailing?: ReactNode;
  icon?: ReactNode;
  countTone?: 'accent' | 'neutral';
  animateCount?: boolean;
}) {
  return (
    <View style={styles.structuredHeader}>
      <View style={styles.headerCopy}>
        <SectionHeading title={title} icon={icon} count={count} countTone={countTone} animateCount={animateCount} />
        {subtitle ? <PreviewText variant="caption" tone="muted" style={styles.subtitle}>{subtitle}</PreviewText> : null}
      </View>
      {trailing ? <View style={styles.headerTrailing}>{trailing}</View> : null}
    </View>
  );
}

export function SectionCard({
  title,
  subtitle,
  count,
  trailing,
  icon,
  children,
  compact = false,
  headerDivider = false,
  animateCount = false,
  style,
  ...props
}: PropsWithChildren<ViewProps & {
  title?: string;
  subtitle?: string;
  count?: number;
  trailing?: ReactNode;
  icon?: ReactNode;
  compact?: boolean;
  headerDivider?: boolean;
  animateCount?: boolean;
}>) {
  const theme = usePreviewTheme();
  const hasHeader = Boolean(title || trailing || icon);

  if (headerDivider && hasHeader) {
    return (
      <View
        {...props}
        style={[
          styles.section,
          styles.dividedSection,
          { backgroundColor: theme.colors.surfaceSection, borderColor: theme.colors.border },
          style,
        ]}
      >
        <SectionHeader title={title || ''} subtitle={subtitle} count={count} trailing={trailing} icon={icon} animateCount={animateCount} />
        <View style={[styles.headerDivider, { backgroundColor: theme.colors.divider }]} />
        <View style={[styles.dividedBody, compact && styles.compactDividedBody]}>{children}</View>
      </View>
    );
  }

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
      {hasHeader ? (
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            {title ? <SectionHeading title={title} icon={icon} count={count} animateCount={animateCount} /> : null}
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
    position: 'relative',
  },
  homeHeroFrame: {
    width: '100%',
    borderRadius: 22,
    overflow: 'visible',
  },
  homeHero: {
    borderRadius: 22,
    paddingTop: previewSpacing.lg,
    overflow: 'hidden',
  },
  section: {
    borderWidth: 1,
    borderRadius: 18,
    padding: previewSpacing.md,
    gap: previewSpacing.sm,
  },
  dividedSection: { padding: 0, gap: 0, overflow: 'hidden' },
  compactSection: {
    paddingVertical: previewSpacing.xs,
    paddingHorizontal: previewSpacing.sm,
    gap: previewSpacing.xxs,
  },
  compactDividedBody: { paddingVertical: previewSpacing.xs, paddingHorizontal: previewSpacing.sm },
  header: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: previewSpacing.xs,
  },
  structuredHeader: {
    minHeight: 50,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: previewSpacing.xs,
    paddingHorizontal: previewSpacing.md,
  },
  headingLeading: { flexDirection: 'row', alignItems: 'center', gap: 7, minWidth: 0 },
  headerCopy: { flex: 1, minWidth: 0, gap: 0 },
  headerTrailing: { flexShrink: 0, flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs },
  headerIcon: { width: 22, height: 22, flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { flexShrink: 1, fontSize: 17, lineHeight: 22, fontWeight: '700' },
  subtitle: { fontSize: 12, lineHeight: 16 },
  headerDivider: { height: StyleSheet.hairlineWidth, alignSelf: 'stretch' },
  dividedBody: { paddingHorizontal: previewSpacing.md, paddingTop: 10, paddingBottom: 12, gap: 8 },
});