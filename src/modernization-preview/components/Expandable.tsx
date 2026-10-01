import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { previewIcons } from '../foundation/icons';
import { previewSpacing } from '../foundation/tokens';
import { usePreviewMotion } from '../foundation/motion';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from './PreviewText';
import { SectionHeader } from './Cards';

export function ExpandableSection({
  title,
  icon,
  count,
  children,
  defaultExpanded = true,
  headerAction,
  collapsedContent,
  borderless = false,
  showDivider = true,
  countTone = 'neutral',
  quietSurface = false,
}: {
  title: string;
  icon?: ReactNode;
  count?: number;
  children: ReactNode;
  defaultExpanded?: boolean;
  headerAction?: ReactNode;
  collapsedContent?: ReactNode;
  borderless?: boolean;
  showDivider?: boolean;
  countTone?: 'accent' | 'neutral';
  quietSurface?: boolean;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const Chevron = previewIcons.expand;
  const chevronProgress = useSharedValue(expanded ? 1 : 0);

  useEffect(() => {
    chevronProgress.value = withTiming(expanded ? 1 : 0, { duration: motion.fast });
  }, [chevronProgress, expanded, motion.fast]);

  const chevronStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${chevronProgress.value * 180}deg` }] }));
  const trailing = (
    <>
      {headerAction ? <View onStartShouldSetResponder={() => true}>{headerAction}</View> : null}
      <Animated.View style={chevronStyle}><Chevron size={17} color={theme.colors.neutralIcon} /></Animated.View>
    </>
  );

  return (
    <View
      style={[
        styles.section,
        borderless && styles.borderlessSection,
        quietSurface && styles.quietSection,
        {
          backgroundColor: quietSurface
            ? theme.mode === 'dark' ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.44)'
            : borderless ? 'transparent' : theme.colors.surfaceSection,
          borderColor: borderless || quietSurface ? 'transparent' : theme.colors.border,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${expanded ? 'Collapse' : 'Expand'} ${title}`}
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((value) => !value)}
        style={({ pressed }) => [styles.headerPressable, pressed && { opacity: 0.88, transform: [{ scale: 1.005 }] }]}
      >
        <SectionHeader title={title} icon={icon} count={count} countTone={countTone} trailing={trailing} />
      </Pressable>
      {expanded ? (
        <View style={[styles.body, !showDivider && styles.bodyNoDivider, { borderTopColor: theme.colors.divider }]}> 
          {children}
        </View>
      ) : collapsedContent ? (
        <View style={[styles.collapsedBody, !showDivider && styles.bodyNoDivider, { borderTopColor: theme.colors.divider }]}> 
          {collapsedContent}
        </View>
      ) : null}
    </View>
  );
}

export function GuideSection({
  items,
  primaryTitle,
  primaryDetail,
  showSupporting = true,
}: {
  items?: string[];
  primaryTitle?: string;
  primaryDetail?: string;
  showSupporting?: boolean;
}) {
  const theme = usePreviewTheme();
  const GuideIcon = previewIcons.guide;
  const HighlightIcon = previewIcons.guideHighlight;
  const normalized = items?.length
    ? items
    : ['You are making steady progress.', 'Consistency is supporting your current target.', 'Keep logging enough detail for useful guidance.'];
  const title = primaryTitle || normalized[0];
  const supporting = primaryTitle ? normalized : normalized.slice(1);

  const primaryInsight = (
    <View style={[styles.primaryInsight, { backgroundColor: theme.mode === 'dark' ? 'rgba(120,173,158,0.11)' : 'rgba(63,117,101,0.07)' }]}> 
      <View style={styles.insightGlyphWrap}>
        <HighlightIcon size={20} color={theme.accent.foreground} />
      </View>
      <View style={styles.primaryCopy}>
        <PreviewText variant="label" style={[styles.primaryTitle, { color: theme.colors.text }]}>{title}</PreviewText>
        {primaryDetail ? <PreviewText variant="caption" tone="muted" style={styles.primaryDetail}>{primaryDetail}</PreviewText> : null}
      </View>
    </View>
  );

  return (
    <ExpandableSection
      title="Guide"
      icon={<GuideIcon size={19} color={theme.accent.foreground} />}
      count={Math.max(1, supporting.length + 1)}
      countTone="neutral"
      collapsedContent={primaryInsight}
      borderless
      showDivider={false}
      quietSurface
    >
      {primaryInsight}
      {showSupporting ? supporting.map((item) => (
        <View key={item} style={styles.guideRow}>
          <View style={[styles.bullet, { backgroundColor: theme.colors.neutralIcon }]} />
          <PreviewText variant="caption" tone="muted" style={styles.guideText}>{item}</PreviewText>
        </View>
      )) : null}
    </ExpandableSection>
  );
}

const styles = StyleSheet.create({
  section: { borderWidth: 1, borderRadius: 18, overflow: 'hidden', width: '100%' },
  borderlessSection: { borderWidth: 0 },
  quietSection: { borderRadius: 22 },
  headerPressable: { width: '100%' },
  body: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.md, paddingTop: 10, paddingBottom: 12, gap: 8 },
  collapsedBody: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.md, paddingTop: 10, paddingBottom: 12 },
  bodyNoDivider: { borderTopWidth: 0 },
  primaryInsight: { borderRadius: 16, paddingVertical: 13, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 11 },
  insightGlyphWrap: { width: 38, height: 38, borderRadius: 19, flexShrink: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(96,181,124,0.14)' },
  primaryCopy: { flex: 1, gap: 1 },
  primaryTitle: { fontSize: 13.5, lineHeight: 18, fontWeight: '700' },
  primaryDetail: { fontSize: 11.5, lineHeight: 16 },
  guideRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 4 },
  bullet: { width: 5, height: 5, borderRadius: 3, marginTop: 5, opacity: 0.72 },
  guideText: { flex: 1, fontSize: 11.5, lineHeight: 16 },
});
