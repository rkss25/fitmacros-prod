import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { previewIcons } from '../foundation/icons';
import { previewSpacing } from '../foundation/tokens';
import { usePreviewMotion } from '../foundation/motion';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from './PreviewText';
import { SectionHeader } from './Cards';
import { IconStage } from './IconStage';
import { useAuthenticatedScrollFocus } from './Shells';

export const EXPANDABLE_COLLAPSE_DURATION = 150;

export function MeasuredReveal({
  visible,
  children,
}: {
  visible: boolean;
  children: ReactNode;
}) {
  const motion = usePreviewMotion();
  const [measuredHeight, setMeasuredHeight] = useState<number | null>(null);
  const progress = useSharedValue(visible ? 1 : 0);

  useEffect(() => {
    const target = visible ? 1 : 0;
    progress.value = motion.reducedMotion
      ? target
      : withTiming(target, {
          duration: visible ? motion.standard : EXPANDABLE_COLLAPSE_DURATION,
          easing: visible ? Easing.out(Easing.cubic) : Easing.inOut(Easing.cubic),
        });
  }, [motion.reducedMotion, motion.standard, progress, visible]);

  const revealStyle = useAnimatedStyle(() => {
    const height = measuredHeight ?? 0;
    return {
      height: height * progress.value,
      opacity: progress.value,
    };
  }, [measuredHeight]);

  const measuringHiddenContent = measuredHeight === null && !visible;

  return (
    <Animated.View
      pointerEvents={visible ? 'auto' : 'none'}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
      style={[
        styles.revealClip,
        measuredHeight === null && visible ? null : revealStyle,
        measuringHiddenContent && styles.revealMeasureHidden,
      ]}
    >
      <View
        style={styles.revealContent}
        onLayout={(event) => {
          const nextHeight = Math.ceil(event.nativeEvent.layout.height);
          setMeasuredHeight((current) => current === nextHeight ? current : nextHeight);
        }}
      >
        {children}
      </View>
    </Animated.View>
  );
}

export function ExpandableSection({
  title,
  icon,
  count,
  children,
  defaultExpanded = true,
  headerAction,
  persistentContent,
  collapsedContent,
  borderless = false,
  showDivider = true,
  countTone = 'neutral',
  animateCount = false,
  quietSurface = false,
}: {
  title: string;
  icon?: ReactNode;
  count?: number;
  children: ReactNode;
  defaultExpanded?: boolean;
  headerAction?: ReactNode;
  persistentContent?: ReactNode;
  collapsedContent?: ReactNode;
  borderless?: boolean;
  showDivider?: boolean;
  countTone?: 'accent' | 'neutral';
  animateCount?: boolean;
  quietSurface?: boolean;
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const focusSection = useAuthenticatedScrollFocus();
  const sectionRef = useRef<View>(null);
  const pendingExpandFocus = useRef(false);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const Chevron = previewIcons.expand;
  const chevronProgress = useSharedValue(expanded ? 1 : 0);

  useEffect(() => {
    const target = expanded ? 1 : 0;
    chevronProgress.value = motion.reducedMotion
      ? target
      : withTiming(target, {
          duration: expanded ? motion.standard : EXPANDABLE_COLLAPSE_DURATION,
          easing: expanded ? Easing.out(Easing.cubic) : Easing.inOut(Easing.cubic),
        });
  }, [chevronProgress, expanded, motion.reducedMotion, motion.standard]);

  useEffect(() => {
    if (!expanded || !pendingExpandFocus.current) return;

    const delay = motion.reducedMotion ? 0 : motion.standard;
    const timer = setTimeout(() => {
      pendingExpandFocus.current = false;
      focusSection(sectionRef.current);
    }, delay);

    return () => clearTimeout(timer);
  }, [expanded, focusSection, motion.reducedMotion, motion.standard]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronProgress.value * 180}deg` }],
  }));

  const trailing = (
    <>
      {headerAction ? <View>{headerAction}</View> : null}
      <Animated.View style={chevronStyle}>
        <IconStage size={22}>
          <Chevron size={18} color={theme.colors.neutralIcon} />
        </IconStage>
      </Animated.View>
    </>
  );

  return (
    <View
      ref={sectionRef}
      style={[
        styles.section,
        borderless && styles.borderlessSection,
        quietSurface && styles.quietSection,
        {
          backgroundColor: quietSurface
            ? theme.mode === 'dark' ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.80)'
            : borderless ? 'transparent' : theme.colors.surfaceSection,
          borderColor: borderless || quietSurface ? 'transparent' : theme.colors.border,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${expanded ? 'Collapse' : 'Expand'} ${title}`}
        accessibilityState={{ expanded }}
        hitSlop={4}
        onPress={() => {
          if (!expanded) {
            pendingExpandFocus.current = true;
          }
          setExpanded((value) => !value);
        }}
        style={({ pressed }) => [styles.headerPressable, pressed && { opacity: 0.88 }]}
      >
        <SectionHeader title={title} icon={icon} count={count} countTone={countTone} animateCount={animateCount} trailing={trailing} />
      </Pressable>

      {persistentContent ? (
        <View style={[styles.persistentBody, !showDivider && styles.bodyNoDivider, { borderTopColor: theme.colors.divider }]}>
          {persistentContent}
        </View>
      ) : null}

      <MeasuredReveal visible={expanded}>
        <View style={[
          styles.body,
          persistentContent && styles.bodyAfterPersistent,
          !showDivider && styles.bodyNoDivider,
          { borderTopColor: theme.colors.divider },
        ]}>
          {children}
        </View>
      </MeasuredReveal>

      {collapsedContent ? (
        <MeasuredReveal visible={!expanded}>
          <View style={[styles.collapsedBody, !showDivider && styles.bodyNoDivider, { borderTopColor: theme.colors.divider }]}>
            {collapsedContent}
          </View>
        </MeasuredReveal>
      ) : null}
    </View>
  );
}

export function GuideSection({
  items,
  primaryTitle,
  primaryDetail,
  showSupporting = true,
  mood = 'neutral',
}: {
  items?: string[];
  primaryTitle?: string;
  primaryDetail?: string;
  showSupporting?: boolean;
  mood?: 'positive' | 'neutral' | 'negative';
}) {
  const theme = usePreviewTheme();
  const GuideIcon = previewIcons.guide;
  const HighlightIcon = mood === 'positive'
    ? previewIcons.guidePositive
    : mood === 'negative'
      ? previewIcons.guideNegative
      : previewIcons.guideNeutral;
  const highlightColor = mood === 'positive'
    ? theme.status.success
    : mood === 'negative'
      ? theme.status.error
      : theme.colors.neutralIcon;
  const normalized = items?.length
    ? items
    : ['You are making steady progress.', 'Consistency is supporting your current target.', 'Keep logging enough detail for useful guidance.'];
  const title = primaryTitle || normalized[0];
  const supporting = primaryTitle ? normalized : normalized.slice(1);

  const primaryInsight = (
    <View style={[styles.primaryInsight, { backgroundColor: theme.colors.surfaceNeutral }]}>
      <View style={styles.insightGlyphWrap}>
        <HighlightIcon size={27} color={highlightColor} strokeWidth={2.1} />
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
      persistentContent={primaryInsight}
      defaultExpanded={false}
      borderless
      showDivider={false}
      quietSurface
    >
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
  headerPressable: { width: '100%', minHeight: 48, justifyContent: 'center' },
  revealClip: { width: '100%', overflow: 'hidden' },
  revealContent: { width: '100%' },
  revealMeasureHidden: { position: 'absolute', left: 0, right: 0, opacity: 0 },
  persistentBody: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.md, paddingTop: 10, paddingBottom: 12 },
  body: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.md, paddingTop: 10, paddingBottom: 12, gap: 8 },
  bodyAfterPersistent: { paddingTop: 0 },
  collapsedBody: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.md, paddingTop: 10, paddingBottom: 12 },
  bodyNoDivider: { borderTopWidth: 0 },
  primaryInsight: { borderRadius: 16, paddingVertical: 13, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 11 },
  insightGlyphWrap: { width: 38, height: 38, flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  primaryCopy: { flex: 1, gap: 1 },
  primaryTitle: { fontSize: 13.5, lineHeight: 18, fontWeight: '700' },
  primaryDetail: { fontSize: 11.5, lineHeight: 16 },
  guideRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 4 },
  bullet: { width: 5, height: 5, borderRadius: 3, marginTop: 5, opacity: 0.72 },
  guideText: { flex: 1, fontSize: 11.5, lineHeight: 16 },
});
