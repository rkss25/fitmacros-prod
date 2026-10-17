import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { previewIcons, type PreviewIconComponent } from '../foundation/icons';
import { previewTextPresets, previewAccentFamilies, previewRadii, previewSpacing, type PreviewAccentName  } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { Button } from './Button';
import { SectionCard, SurfaceCard } from './Cards';
import { PreviewText } from './PreviewText';
import { RecordRowShell } from './Records';
import { InsetSurface, MetricCell, MetricGrid } from './AppPatterns';
import { SelectionCard, SelectionIndicator } from './Controls';
import { PreviewSurface } from './PreviewSurface';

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
            leading={<InsetSurface tone="accent" style={styles.quotaIcon}><Icon size={17} color={theme.accent.foreground} /></InsetSurface>}
            title={row.label}
            detail={row.description}
            trailing={(
              <View style={styles.quotaCompare}>
                <View style={styles.quotaColumn}><PreviewText variant="label">{row.free}</PreviewText><PreviewText variant="caption" tone="muted">Free</PreviewText></View>
                <PreviewText variant="caption" tone="muted">→</PreviewText>
                <InsetSurface tone="accent" style={styles.premiumQuota}><PreviewText variant="label" style={{ color: theme.accent.foreground }}>{row.premium}</PreviewText><PreviewText variant="caption" style={{ color: theme.accent.foreground }}>Premium</PreviewText></InsetSurface>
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
        <InsetSurface tone="accent" style={styles.gateIcon}><Crown size={20} color={theme.accent.foreground} /></InsetSurface>
        <View style={styles.gateCopy}>
          <PreviewText variant="section">{title}</PreviewText>
          <PreviewText variant="detail" tone="muted">{description}</PreviewText>
        </View>
      </View>
      <InsetSurface style={styles.gateTrial}>
        <PreviewText variant="label">14-day free trial</PreviewText>
        <PreviewText variant="caption" tone="muted">Then $4.99/month or $39.99/year.</PreviewText>
      </InsetSurface>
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
          <SelectionCard
            key={plan.key}
            selected={selected}
            onPress={() => onChange(plan.key)}
            style={styles.planCard}
            accessibilityLabel={`${plan.title} Premium plan`}
          >
            <View style={styles.planTitleRow}>
              <SelectionIndicator selected={selected} />
              <PreviewText variant="label" style={styles.planTitle}>{plan.title}</PreviewText>
              {plan.badge ? <View style={[styles.bestValue, { backgroundColor: theme.accent.base }]}><PreviewText variant="caption" style={styles.bestValueText}>{plan.badge}</PreviewText></View> : null}
            </View>
            <PreviewText variant="section">{plan.price}</PreviewText>
            <PreviewText variant="caption" tone="muted">{plan.helper}</PreviewText>
            {plan.key === 'annual' ? <PreviewText variant="caption" tone="muted">14-day free trial</PreviewText> : null}
          </SelectionCard>
        );
      })}
    </View>
  );
}

export function MoreProfileSummary({
  name,
  premium,
  onPress,
}: {
  name: string;
  premium: boolean;
  onPress: () => void;
}) {
  const theme = usePreviewTheme();
  const Forward = previewIcons.forward;
  return (
    <SurfaceCard>
      <RecordRowShell
        leading={(
          <View style={[styles.moreAvatar, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.border }]}>
            <PreviewText variant="title" style={{ color: theme.accent.foreground }}>{name.slice(0, 1).toUpperCase()}</PreviewText>
          </View>
        )}
        title={name}
        detail={premium ? 'Premium Plan' : 'Free Plan'}
        metadata={<PreviewText variant="caption" tone="accent" style={styles.moreProfileMeta}>Profile & Targets</PreviewText>}
        trailing={<Forward size={16} color={theme.colors.neutralIcon} />}
        accessibilityLabel="Open Profile"
        onPress={onPress}
      />
    </SurfaceCard>
  );
}

export function PremiumUpsellCard({ onPress }: { onPress: () => void }) {
  const theme = usePreviewTheme();
  return (
    <SurfaceCard style={[styles.premiumUpsell, { backgroundColor: theme.colors.surfaceNeutral }]}>
      <View style={styles.premiumUpsellRow}>
        <InsetSurface style={styles.premiumUpsellIcon}>
          <previewIcons.premium size={20} color={theme.accent.foreground} />
        </InsetSurface>
        <View style={styles.premiumUpsellCopy}>
          <PreviewText variant="section" style={[styles.premiumUpsellTitle, { color: theme.accent.pressed }]}>Go Premium</PreviewText>
          <PreviewText variant="caption" tone="muted" style={styles.premiumUpsellDetail}>Unlock Auto-Log, Insights, Simulator and other Premium features.</PreviewText>
        </View>
        <Button size="small" onPress={onPress}>View Premium</Button>
      </View>
    </SurfaceCard>
  );
}

export function AccentPicker({
  value,
  onChange,
}: {
  value: PreviewAccentName;
  onChange: (accent: PreviewAccentName) => void;
}) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Authenticated accent" style={styles.swatchRow}>
      {(Object.keys(previewAccentFamilies) as PreviewAccentName[]).map((accent) => {
        const item = previewAccentFamilies[accent];
        const active = value === accent;
        return (
          <Pressable
            key={accent}
            accessibilityRole="radio"
            accessibilityLabel={`${item.name} accent`}
            accessibilityState={{ checked: active }}
            onPress={() => onChange(accent)}
            style={[styles.swatchButton, { borderColor: active ? item.base : 'transparent' }]}
          >
            <View style={[styles.swatch, { backgroundColor: item.base }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

export type ProfileOverviewMetric = {
  label: string;
  value: string;
  icon?: ReactNode;
};

export function ProfileOverview({
  name,
  metrics,
}: {
  name: string;
  metrics: ReadonlyArray<ProfileOverviewMetric>;
}) {
  const theme = usePreviewTheme();
  return (
    <View style={styles.profileOverview}>
      <View style={[styles.profileAvatar, { backgroundColor: theme.colors.surfaceSecondary, borderColor: theme.colors.border }]}>
        <PreviewText variant="hero" style={{ color: theme.accent.foreground }}>{name.slice(0, 1).toUpperCase()}</PreviewText>
      </View>
      <View style={styles.profileMetrics}>
        {metrics.map((item) => <MetricCell key={item.label} label={item.label} value={item.value} icon={item.icon} />)}
      </View>
    </View>
  );
}

export type NutritionTargetMetric = {
  label: string;
  value: string;
  color: string;
  icon?: ReactNode;
};

export function NutritionTargetGrid({ items }: { items: ReadonlyArray<NutritionTargetMetric> }) {
  return (
    <MetricGrid>
      {items.map((item) => <MetricCell key={item.label} label={item.label} value={item.value} icon={item.icon} color={item.color} tinted />)}
    </MetricGrid>
  );
}

export function PremiumHeroPanel({
  eyebrow,
  title,
  detail,
  trialTitle,
  trialDetail,
}: {
  eyebrow: string;
  title: string;
  detail: string;
  trialTitle: string;
  trialDetail: string;
}) {
  const theme = usePreviewTheme();
  return (
    <PreviewSurface variant="primary" style={[styles.premiumHeroPanel, { backgroundColor: theme.accent.pressed }]}>
      <View style={styles.premiumHeroHeader}>
        <View style={styles.premiumHeroCopy}>
          <PreviewText variant="caption" style={styles.premiumHeroEyebrow}>{eyebrow}</PreviewText>
          <PreviewText variant="title" style={styles.premiumHeroText}>{title}</PreviewText>
          <PreviewText variant="detail" style={styles.premiumHeroMuted}>{detail}</PreviewText>
        </View>
        <View style={styles.premiumCrown}><previewIcons.premium size={44} color="#FFD66B" strokeWidth={1.8} /></View>
      </View>
      <InsetSurface tone="accent" style={styles.trialBanner}>
        <previewIcons.premium size={22} color={theme.accent.foreground} />
        <View style={styles.trialCopy}>
          <PreviewText variant="label" style={{ color: theme.accent.pressed }}>{trialTitle}</PreviewText>
          <PreviewText variant="caption" style={{ color: theme.colors.textMuted }}>{trialDetail}</PreviewText>
        </View>
      </InsetSurface>
    </PreviewSurface>
  );
}

export type PremiumFeature = { label: string; icon: PreviewIconComponent };

export function PremiumFeatureGrid({ items }: { items: ReadonlyArray<PremiumFeature> }) {
  const theme = usePreviewTheme();
  return (
    <View style={styles.featureGrid}>
      {items.map(({ label, icon: Icon }) => (
        <View key={label} style={styles.featureCell}>
          <InsetSurface tone="accent" style={styles.featureIcon}>
            <Icon size={18} color={theme.accent.foreground} />
          </InsetSurface>
          <PreviewText variant="label" style={styles.featureLabel}>{label}</PreviewText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  inlineActions: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xxs },
  moreEyebrow: { fontSize: previewTextPresets.small.fontSize, letterSpacing: 0.35 },
  quotaIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  quotaCompare: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs },
  quotaColumn: { minWidth: 46, alignItems: 'center' },
  premiumQuota: { minWidth: 62, borderRadius: previewRadii.md, paddingHorizontal: 7, paddingVertical: 4, alignItems: 'center' },
  planRow: { flexDirection: 'row', flexWrap: 'wrap', gap: previewSpacing.xs },
  planCard: { flex: 1, minWidth: 150, minHeight: 104, padding: previewSpacing.sm, gap: 4 },
  planTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  planTitle: { flex: 1 },
  bestValue: { borderRadius: previewRadii.pill, paddingHorizontal: 6, paddingVertical: 2 },
  bestValueText: { color: '#FFFFFF', ...previewTextPresets.micro },
  gateHeader: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm },
  gateIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  gateCopy: { flex: 1, gap: 2 },
  gateTrial: { padding: previewSpacing.xs, gap: 2 },
  moreAvatar: { width: 56, height: 56, borderRadius: 28, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  moreProfileMeta: { ...previewTextPresets.small },
  premiumUpsell: { padding: 14 },
  premiumUpsellRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  premiumUpsellIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  premiumUpsellCopy: { flex: 1, gap: 0 },
  premiumUpsellTitle: { ...previewTextPresets.itemTitle },
  premiumUpsellDetail: { ...previewTextPresets.small },
  swatchRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  swatchButton: { width: 25, height: 25, borderRadius: 13, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 15, height: 15, borderRadius: 8 },
  profileOverview: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm },
  profileAvatar: { width: 68, height: 68, borderRadius: 34, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  profileMetrics: { flex: 1, flexDirection: 'row', gap: previewSpacing.xs },
  premiumHeroPanel: { borderRadius: 22, padding: previewSpacing.md, gap: previewSpacing.sm, overflow: 'hidden' },
  premiumHeroHeader: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm },
  premiumHeroCopy: { flex: 1, gap: 3 },
  premiumHeroEyebrow: { color: 'rgba(255,255,255,0.78)', letterSpacing: 1 },
  premiumHeroText: { color: '#FFFFFF' },
  premiumHeroMuted: { color: 'rgba(255,255,255,0.88)' },
  premiumCrown: { width: 70, height: 70, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  trialBanner: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm, borderRadius: 12, padding: previewSpacing.sm },
  trialCopy: { flex: 1 },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: previewSpacing.xs },
  featureCell: { width: '48%', minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs },
  featureIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  featureLabel: { flex: 1 },
});
