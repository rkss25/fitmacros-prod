import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { previewIcons } from '../foundation/icons';
import { previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PreviewText } from './PreviewText';
import { CountPill } from './Controls';

export function ExpandableSection({
  title,
  icon,
  count,
  children,
  defaultExpanded = true,
  headerAction,
  collapsedContent,
}: {
  title: string;
  icon?: ReactNode;
  count?: number;
  children: ReactNode;
  defaultExpanded?: boolean;
  headerAction?: ReactNode;
  collapsedContent?: ReactNode;
}) {
  const theme = usePreviewTheme();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const Chevron = previewIcons.expand;
  const chevronProgress = useSharedValue(expanded ? 1 : 0);
  useEffect(() => { chevronProgress.value = withTiming(expanded ? 1 : 0, { duration: 180 }); }, [chevronProgress, expanded]);
  const chevronStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${chevronProgress.value * 180}deg` }] }));
  return (
    <Animated.View
      layout={LinearTransition.duration(200)}
      style={[styles.section, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${expanded ? 'Collapse' : 'Expand'} ${title}`}
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((value) => !value)}
        style={({ pressed }) => [styles.header, pressed && { opacity: 0.78 }]}
      >
        <View style={styles.headerLeading}>
          {icon ? <View style={styles.headerIcon}>{icon}</View> : null}
          <PreviewText variant="section" style={styles.title}>{title}</PreviewText>
          {typeof count === 'number' ? <CountPill>{count}</CountPill> : null}
        </View>
        <View style={styles.headerTrailing}>
          {headerAction ? <View onStartShouldSetResponder={() => true}>{headerAction}</View> : null}
          <Animated.View style={chevronStyle}><Chevron size={17} color={theme.colors.neutralIcon} /></Animated.View>
        </View>
      </Pressable>
      {expanded ? (
        <Animated.View
          entering={FadeIn.duration(180)}
          exiting={FadeOut.duration(120)}
          layout={LinearTransition.duration(200)}
          style={[styles.body, { borderTopColor: theme.colors.divider }]}
        >
          {children}
        </Animated.View>
      ) : collapsedContent ? (
        <Animated.View
          entering={FadeIn.duration(160)}
          exiting={FadeOut.duration(100)}
          layout={LinearTransition.duration(200)}
          style={[styles.collapsedBody, { borderTopColor: theme.colors.divider }]}
        >
          {collapsedContent}
        </Animated.View>
      ) : null}
    </Animated.View>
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
    <View style={[styles.primaryInsight, { backgroundColor: theme.accent.surface }]}> 
      <View style={styles.insightGlyphWrap}>
        <Bulb size={24} color={theme.accent.foreground} />
      </View>
      <View style={styles.primaryCopy}>
        <PreviewText variant="label" style={[styles.primaryTitle, { color: theme.accent.pressed }]}>{title}</PreviewText>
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
  header: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingHorizontal: previewSpacing.md },
  headerLeading: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 7 },
  headerTrailing: { flexShrink: 0, flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerIcon: { width: 20, alignItems: 'center' },
  title: { flexShrink: 1, fontSize: 17, lineHeight: 22, fontWeight: '700' },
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
