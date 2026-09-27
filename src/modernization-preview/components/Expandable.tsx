import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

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
}: {
  title: string;
  icon?: ReactNode;
  count?: number;
  children: ReactNode;
  defaultExpanded?: boolean;
  headerAction?: ReactNode;
}) {
  const theme = usePreviewTheme();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const Chevron = expanded ? previewIcons.collapse : previewIcons.expand;
  return (
    <View style={[styles.section, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${expanded ? 'Collapse' : 'Expand'} ${title}`}
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((value) => !value)}
        style={({ pressed }) => [styles.header, pressed && { opacity: 0.72 }]}
      >
        {icon ? <View style={styles.headerIcon}>{icon}</View> : null}
        <PreviewText variant="section" style={styles.title}>{title}</PreviewText>
        {typeof count === 'number' ? <CountPill>{count}</CountPill> : null}
        {headerAction ? <View onStartShouldSetResponder={() => true}>{headerAction}</View> : null}
        <Chevron size={17} color={theme.colors.neutralIcon} />
      </Pressable>
      {expanded ? <View style={[styles.body, { borderTopColor: theme.colors.divider }]}>{children}</View> : null}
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
  const Info = previewIcons.info;
  const normalized = items?.length
    ? items
    : ['You are making steady progress.', 'Consistency is supporting your current target.', 'Keep logging enough detail for useful guidance.'];
  const title = primaryTitle || normalized[0];
  const supporting = primaryTitle ? normalized : normalized.slice(1);
  return (
    <ExpandableSection title="Guide" icon={<Sparkles size={17} color={theme.accent.foreground} />} count={Math.max(1, supporting.length + 1)}>
      <View style={[styles.primaryInsight, { backgroundColor: theme.accent.surface }]}>
        <View style={[styles.insightIcon, { backgroundColor: theme.colors.surfaceRaised }]}>
          <Info size={17} color={theme.accent.foreground} />
        </View>
        <View style={styles.primaryCopy}>
          <PreviewText variant="label" style={[styles.primaryTitle, { color: theme.accent.pressed }]}>{title}</PreviewText>
          {primaryDetail ? <PreviewText variant="caption" tone="muted" style={styles.primaryDetail}>{primaryDetail}</PreviewText> : null}
        </View>
      </View>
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
  section: { borderWidth: 1, borderRadius: 18, overflow: 'hidden' },
  header: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: previewSpacing.md },
  headerIcon: { width: 20, alignItems: 'center' },
  title: { flex: 1, fontSize: 17, lineHeight: 22, fontWeight: '700' },
  body: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: previewSpacing.md, paddingTop: 10, paddingBottom: 12, gap: 8 },
  primaryInsight: { borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  insightIcon: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  primaryCopy: { flex: 1, gap: 1 },
  primaryTitle: { fontSize: 13, lineHeight: 17 },
  primaryDetail: { fontSize: 11.5, lineHeight: 16 },
  guideRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 4 },
  bullet: { width: 5, height: 5, borderRadius: 3, marginTop: 5 },
  guideText: { flex: 1, fontSize: 11.5, lineHeight: 16 },
});
