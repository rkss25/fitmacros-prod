import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { getPreviewGlassMaterial } from '../foundation/glass';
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
  tone = 'default',
  appearance = 'default',
}: {
  title: string;
  icon?: ReactNode;
  count?: number;
  children: ReactNode;
  defaultExpanded?: boolean;
  headerAction?: ReactNode;
  collapsedContent?: ReactNode;
  tone?: 'default' | 'guide';
  appearance?: 'default' | 'glass';
}) {
  const theme = usePreviewTheme();
  const motion = usePreviewMotion();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const Chevron = previewIcons.expand;
  const chevronProgress = useSharedValue(expanded ? 1 : 0);
  const glass = getPreviewGlassMaterial(theme.mode, tone === 'guide' ? 'soft' : 'medium');
  const useGlass = appearance === 'glass' || tone === 'guide';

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

  const backgroundColor = useGlass ? glass.surface : theme.colors.surfaceSection;
  const borderColor = useGlass ? glass.border : theme.colors.border;
  const dividerColor = useGlass ? glass.divider : theme.colors.divider;

  return (
    <View
      style={[
        styles.section,
        useGlass && styles.glassSection,
        { backgroundColor, borderColor },
        useGlass ? glass.webBackdrop : undefined,
        useGlass ? glass.webRaised : theme.shadows.subtle,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${expanded ? 'Collapse' : 'Expand'} ${title}`}
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((value) => !value)}
        style={({ pressed }) => [styles.headerPressable, pressed && { opacity: 0.82 }]}
      >
        <SectionHeader title={title} icon={icon} count={count} countTone={useGlass ? 'neutral' : 'accent'} trailing={trailing} />
      </Pressable>
      {expanded ? (
        <View style={[styles.body, { borderTopColor: dividerColor }]}>
          {children}
        </View>
      ) : collapsedContent ? (
        <View style={[styles.collapsedBody, { borderTopColor: dividerColor }]}>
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
}: {
  items?: string[];
  primaryTitle?: string;
  primaryDetail?: string;
}) {
  const theme = usePreviewTheme();
  const Sparkles = previewIcons.guide;
  const Bulb = previewIcons.guideHighlight;
  const normalized = items?.length
    ? items
    : ['You are making steady progress.', 'Consistency is supporting your current target.', 'Keep logging enough detail for useful guidance.'];
  const title = primaryTitle || normalized[0];
  const supporting = primaryTitle ? normalized : normalized.slice(1);
  const insightBackground = theme.mode === 'dark' ? 'rgba(255, 255, 255, 0.045)' : 'rgba(255, 255, 255, 0.42)';

  const primaryInsight = (
    <View style={[styles.primaryInsight, { backgroundColor: insightBackground, borderColor: theme.mode === 'dark' ? 'rgba(255,255,255,0.055)' : 'rgba(32,42,48,0.055)' }]}>
      <View style={styles.insightGlyphWrap}>
        <Bulb size={24} color={theme.colors.neutralIcon} />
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
      icon={<Sparkles size={17} color={theme.colors.neutralIcon} />}
      count={Math.max(1, supporting.length + 1)}
      collapsedContent={primaryInsight}
      tone="guide"
      appearance="glass"
    >
      {primaryInsight}
      {supporting.map((item) => (
        <View key={item} style={styles.guideRow}>
          <View style={[styles.bullet, { backgroundColor: theme.colors.neutralIcon }]} />
          <PreviewText variant="caption" tone="muted" style={styles.guideText}>{item}</PreviewText>
        </View>
      ))}
    </ExpandableSection>
  );
}

const styles = StyleSheet.create({
  section: { borderWidth: 1, borderRadius: 18, overflow: 'hidden', width: '100%' },
  glassSection: { position: 'relative' },
  headerPressable: { width: '100%' },
  body: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.md, paddingTop: 10, paddingBottom: 12, gap: 8 },
  collapsedBody: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.md, paddingTop: 10, paddingBottom: 12 },
  primaryInsight: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  insightGlyphWrap: { width: 28, flexShrink: 0, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  primaryCopy: { flex: 1, gap: 1 },
  primaryTitle: { fontSize: 13, lineHeight: 17 },
  primaryDetail: { fontSize: 11.5, lineHeight: 16 },
  guideRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 4 },
  bullet: { width: 5, height: 5, borderRadius: 3, marginTop: 5, opacity: 0.64 },
  guideText: { flex: 1, fontSize: 11.5, lineHeight: 16 },
});
