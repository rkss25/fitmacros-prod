import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { Button } from './Button';
import { SectionCard } from './Cards';
import { PreviewText } from './PreviewText';
import { RecordRowShell } from './Records';

export function ProfileSection({
  title,
  editing = false,
  onEdit,
  onSave,
  onCancel,
  children,
}: {
  title: string;
  editing?: boolean;
  onEdit?: () => void;
  onSave?: () => void;
  onCancel?: () => void;
  children: ReactNode;
}) {
  const theme = usePreviewTheme();
  const Edit = previewIcons.edit;
  const Check = previewIcons.check;
  const trailing = editing ? (
    <View style={styles.inlineActions}>
      {onCancel ? <Button variant="tertiary" size="small" onPress={onCancel}>Cancel</Button> : null}
      {onSave ? <Button variant="tertiary" size="small" icon={<Check size={15} color={theme.accent.foreground} />} onPress={onSave}>Save</Button> : null}
    </View>
  ) : onEdit ? <Button variant="tertiary" size="small" icon={<Edit size={14} color={theme.accent.foreground} />} onPress={onEdit}>Edit</Button> : undefined;
  return <SectionCard title={title} trailing={trailing}>{children}</SectionCard>;
}

export function MoreSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SectionCard>
      <PreviewText variant="caption" tone="accent" style={styles.moreEyebrow}>{title.toUpperCase()}</PreviewText>
      {children}
    </SectionCard>
  );
}

export type PremiumQuota = { label: string; free: string; premium: string; description?: string };

export function PremiumQuotaComparison({ rows }: { rows: ReadonlyArray<PremiumQuota> }) {
  const theme = usePreviewTheme();
  const iconFor = (label: string) => label.toLowerCase().includes('photo') ? previewIcons.photo : label.toLowerCase().includes('barcode') ? previewIcons.barcode : previewIcons.voice;
  return (
    <SectionCard title="Higher Assisted-Logging Limits" subtitle="Log more, faster, with higher daily limits.">
      {rows.map((row) => {
        const Icon = iconFor(row.label);
        return (
          <RecordRowShell
            key={row.label}
            leading={<View style={[styles.quotaIcon, { backgroundColor: theme.accent.surface }]}><Icon size={17} color={theme.accent.foreground} /></View>}
            title={row.label}
            detail={row.description}
            trailing={(
              <View style={styles.quotaCompare}>
                <View style={styles.quotaColumn}><PreviewText variant="label">{row.free}</PreviewText><PreviewText variant="caption" tone="muted">Free</PreviewText></View>
                <PreviewText variant="caption" tone="muted">→</PreviewText>
                <View style={[styles.premiumQuota, { backgroundColor: theme.accent.surface }]}><PreviewText variant="label" style={{ color: theme.accent.foreground }}>{row.premium}</PreviewText><PreviewText variant="caption" style={{ color: theme.accent.foreground }}>Premium</PreviewText></View>
              </View>
            )}
          />
        );
      })}
    </SectionCard>
  );
}


export function PremiumFeatureGate({
  title,
  description,
  onGoPremium,
  onPreviewPremium,
}: {
  title: string;
  description: string;
  onGoPremium: () => void;
  onPreviewPremium?: () => void;
}) {
  const theme = usePreviewTheme();
  const Crown = previewIcons.premium;
  return (
    <SectionCard>
      <View style={styles.gateHeader}>
        <View style={[styles.gateIcon, { backgroundColor: theme.accent.surface }]}><Crown size={20} color={theme.accent.foreground} /></View>
        <View style={styles.gateCopy}>
          <PreviewText variant="section">{title}</PreviewText>
          <PreviewText variant="detail" tone="muted">{description}</PreviewText>
        </View>
      </View>
      <View style={[styles.gateTrial, { backgroundColor: theme.colors.surfaceSoft, borderColor: theme.colors.border }]}>
        <PreviewText variant="label">14-day free trial</PreviewText>
        <PreviewText variant="caption" tone="muted">Then $4.99/month or $39.99/year.</PreviewText>
      </View>
      <Button fullWidth onPress={onGoPremium}>Go Premium</Button>
      {onPreviewPremium ? <Button fullWidth variant="secondary" onPress={onPreviewPremium}>Preview Premium state</Button> : null}
    </SectionCard>
  );
}

export type PremiumPlan = 'monthly' | 'annual';

export function PremiumPlanSelector({
  value,
  onChange,
  monthly = '$4.99/month',
  annual = '$39.99/year',
}: {
  value: PremiumPlan;
  onChange: (value: PremiumPlan) => void;
  monthly?: string;
  annual?: string;
}) {
  const theme = usePreviewTheme();
  const plans: Array<{ key: PremiumPlan; title: string; price: string; helper: string; badge?: string }> = [
    { key: 'monthly', title: 'Monthly', price: monthly, helper: '14-day free trial' },
    { key: 'annual', title: 'Yearly', price: annual, helper: 'Just $3.33/month', badge: 'BEST VALUE' },
  ];
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Premium plan" style={styles.planRow}>
      {plans.map((plan) => {
        const selected = value === plan.key;
        return (
          <Pressable
            key={plan.key}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(plan.key)}
            style={({ pressed }) => [
              styles.planCard,
              { borderColor: selected ? theme.accent.foreground : theme.colors.border, backgroundColor: selected ? theme.accent.surface : theme.colors.surface },
              pressed && { opacity: 0.76 },
            ]}
          >
            <View style={styles.planTitleRow}>
              <View style={[styles.radioOuter, { borderColor: selected ? theme.accent.foreground : theme.colors.textSoft }]}>{selected ? <View style={[styles.radioInner, { backgroundColor: theme.accent.foreground }]} /> : null}</View>
              <PreviewText variant="label" style={styles.planTitle}>{plan.title}</PreviewText>
              {plan.badge ? <View style={[styles.bestValue, { backgroundColor: theme.accent.base }]}><PreviewText variant="caption" style={styles.bestValueText}>{plan.badge}</PreviewText></View> : null}
            </View>
            <PreviewText variant="section">{plan.price}</PreviewText>
            <PreviewText variant="caption" tone="muted">{plan.helper}</PreviewText>
            {plan.key === 'annual' ? <PreviewText variant="caption" tone="muted">14-day free trial</PreviewText> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  inlineActions: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xxs },
  moreEyebrow: { fontSize: 11, letterSpacing: 0.35 },
  quotaIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  quotaCompare: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs },
  quotaColumn: { minWidth: 46, alignItems: 'center' },
  premiumQuota: { minWidth: 62, borderRadius: previewRadii.md, paddingHorizontal: 7, paddingVertical: 4, alignItems: 'center' },
  planRow: { flexDirection: 'row', flexWrap: 'wrap', gap: previewSpacing.xs },
  planCard: { flex: 1, minWidth: 150, minHeight: 104, borderWidth: 1, borderRadius: previewRadii.card, padding: previewSpacing.sm, gap: 4 },
  planTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  planTitle: { flex: 1 },
  radioOuter: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  bestValue: { borderRadius: previewRadii.pill, paddingHorizontal: 6, paddingVertical: 2 },
  bestValueText: { color: '#FFFFFF', fontSize: 9, lineHeight: 12 },
  gateHeader: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm },
  gateIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  gateCopy: { flex: 1, gap: 2 },
  gateTrial: { borderWidth: 1, borderRadius: previewRadii.md, padding: previewSpacing.xs, gap: 2 },
});
