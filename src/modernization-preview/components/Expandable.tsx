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
  tone = 'default',
}: {
  title: string;
  icon?: ReactNode;
  count?: number;
  children: ReactNode;
  defaultExpanded?: boolean;
  headerAction?: ReactNode;
  collapsedContent?: ReactNode;
  tone?: 'default' | 'guide';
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

  const guideTone = tone === 'guide';
  const sectionBackground = guideTone
    ? (theme.mode === 'dark' ? 'rgba(22, 43, 45, 0.84)' : 'rgba(246, 252, 249, 0.95)')
    : theme.colors.surfaceSection;
  const sectionBorder = guideTone
    ? (theme.mode === 'dark' ? 'rgba(111, 190, 177, 0.22)' : 'rgba(63, 117, 101, 0.13)')
    : theme.colors.border;

  return (
    <View style={[styles.section, guideTone && styles.guideSection, { backgroundColor: sectionBackground, borderColor: sectionBorder }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${expanded ? 'Collapse' : 'Expand'} ${title}`}
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((value) => !value)}
        style={({ pressed }) => [styles.headerPressable, pressed && { opacity: 0.82 }]}
      >
        <SectionHeader title={title} icon={icon} count={count} trailing={trailing} />
      </Pressable>
      {expanded ? (
        <View style={[styles.body, { borderTopColor: theme.colors.divider }]}>
          {children}
        </View>
      ) : collapsedContent ? (
        <View style={[styles.collapsedBody, { borderTopColor: theme.colors.divider }]}>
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

  const primaryInsight = (
    <View style={[styles.primaryInsight, { backgroundColor: theme.mode === 'dark' ? 'rgba(23, 112, 103, 0.18)' : 'rgba(219, 236, 229, 0.58)' }]}>
      <View style={styles.insightGlyphWrap}>
        <Bulb size={24} color={theme.accent.foreground} />
      </View>
      <View style={styles.primaryCopy}>
        <PreviewText variant="label" style={[styles.primaryTitle, { color: theme.mode === 'dark' ? theme.accent.foreground : theme.accent.pressed }]}>{title}</PreviewText>
        {primaryDetail ? <PreviewText variant="caption" tone="muted" style={styles.primaryDetail}>{primaryDetail}</PreviewText> : null}
      </View>
    </View>
  );

  return (
    <ExpandableSection
      title="Guide"
      icon={<Sparkles size={17} color={theme.accent.foreground} />}
      count={Math.max(1, supporting.length + 1)}
      collapsedContent={primaryInsight}
      tone="guide"
    >
      {primaryInsight}
      {supporting.map((item) => (
        <View key={item} style={styles.guideRow}>
          <View style={[styles.bullet, { backgroundColor: theme.accent.foreground }]} />
          <PreviewText variant="caption" tone="muted" style={styles.guideText}>{item}</PreviewText>
        </View>
      ))}
    </ExpandableSection>
  );
}

const styles = StyleSheet.create({
  section: { borderWidth: 1, borderRadius: 18, overflow: 'hidden', width: '100%' },
  guideSection: { shadowOpacity: 0 },
  headerPressable: { width: '100%' },
  body: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.md, paddingTop: 10, paddingBottom: 12, gap: 8 },
  collapsedBody: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.md, paddingTop: 10, paddingBottom: 12 },
  primaryInsight: { borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  insightGlyphWrap: { width: 28, flexShrink: 0, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  primaryCopy: { flex: 1, gap: 1 },
  primaryTitle: { fontSize: 13, lineHeight: 17 },
  primaryDetail: { fontSize: 11.5, lineHeight: 16 },
  guideRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 4 },
  bullet: { width: 5, height: 5, borderRadius: 3, marginTop: 5 },
  guideText: { flex: 1, fontSize: 11.5, lineHeight: 16 },
});
