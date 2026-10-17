import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { previewIcons, type PreviewSemanticIconName } from '../foundation/icons';
import { previewTextPresets, previewRadii, previewSpacing  } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewViewport } from '../interaction/viewport/PreviewViewportProvider';
import type { PreviewSimulatorState } from '../state/types';
import { Button } from './Button';
import { HeroCard, SectionCard } from './Cards';
import { ExpandableSection } from './Expandable';
import { FormControl } from './FormControl';
import { ModalComposerShell } from './Overlays';
import { PreviewText } from './PreviewText';
import { RecordRowShell } from './Records';
import { SelectionChips } from './Controls';
import { FieldGrid, InsetSurface } from './AppPatterns';

export type SimulatorKpi = { label: string; value: string; icon?: PreviewSemanticIconName; color?: string };

function SimulatorKpiCell({ item }: { item: SimulatorKpi }) {
  const theme = usePreviewTheme();
  const Icon = item.icon ? previewIcons[item.icon] : previewIcons.activity;
  const color = item.color || theme.accent.foreground;
  return (
    <View style={styles.kpi}>
      <InsetSurface tone="semantic" color={color} style={styles.kpiIcon}><Icon size={17} color={color} /></InsetSurface>
      <PreviewText variant="label" style={styles.kpiValue}>{item.value}</PreviewText>
      <PreviewText variant="caption" tone="muted" style={styles.kpiLabel}>{item.label}</PreviewText>
    </View>
  );
}

export function SimulatorOutlookHero({
  currentWeight,
  projectedWeight,
  status,
  kpis,
  onExport,
  disclaimer = 'Simulation only. Changes do not change saved targets.',
}: {
  currentWeight: string;
  projectedWeight: string;
  status: string;
  kpis: ReadonlyArray<SimulatorKpi>;
  onExport: () => void;
  disclaimer?: string;
}) {
  const theme = usePreviewTheme();
  const { width } = usePreviewViewport().layout;
  const compact = width < 720;
  const Export = previewIcons.exportPdf;
  const Status = previewIcons.status;
  const Info = previewIcons.info;
  return (
    <HeroCard style={styles.outlookHero}>
      <View style={styles.heroLabelRow}>
        <PreviewText variant="caption" tone="muted" style={styles.eyebrow}>SIMULATION OUTLOOK</PreviewText>
        <Button variant="tertiary" size="small" onPress={onExport} icon={<Export size={15} color={theme.accent.foreground} />}>Export PDF</Button>
      </View>
      <View style={[styles.outlookPrimary, compact && styles.outlookPrimaryCompact]}>
        <View style={styles.weightProjection}>
          <View><PreviewText variant="hero" style={styles.outlookWeight}>{currentWeight}</PreviewText><PreviewText variant="caption" tone="muted">Current weight</PreviewText></View>
          <PreviewText variant="title" tone="muted">→</PreviewText>
          <View><PreviewText variant="hero" style={styles.outlookWeight}>{projectedWeight}</PreviewText><PreviewText variant="caption" tone="muted">Projected weight</PreviewText></View>
        </View>
        <InsetSurface tone="accent" style={styles.reachability}>
          <View style={styles.reachabilityTitle}><Status size={17} color={theme.accent.foreground} /><PreviewText variant="label" style={{ color: theme.accent.foreground, flexShrink: 1 }}>{status}</PreviewText></View>
          <PreviewText variant="caption" tone="muted">Based on the current scenario and assumptions.</PreviewText>
        </InsetSurface>
      </View>
      <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
      <View style={styles.kpiGrid}>{kpis.map((item) => <SimulatorKpiCell key={item.label} item={item} />)}</View>
      <InsetSurface style={styles.disclaimer}><Info size={15} color={theme.status.info} /><PreviewText variant="caption" tone="muted" style={{ flex: 1 }}>{disclaimer}</PreviewText></InsetSurface>
    </HeroCard>
  );
}

function summaryIcon(label: string): PreviewSemanticIconName {
  const key = label.toLowerCase();
  if (key.includes('calorie')) return 'calories';
  if (key.includes('protein')) return 'protein';
  if (key.includes('carb')) return 'carbs';
  if (key.includes('fat')) return 'fats';
  if (key.includes('activity')) return 'activity';
  if (key.includes('horizon')) return 'calendar';
  return 'info';
}

function summaryColor(label: string, theme: ReturnType<typeof usePreviewTheme>) {
  const key = label.toLowerCase();
  if (key.includes('calorie')) return theme.metrics.calories;
  if (key.includes('protein')) return theme.metrics.protein;
  if (key.includes('carb')) return theme.metrics.carbs;
  if (key.includes('fat')) return theme.metrics.fats;
  return theme.accent.foreground;
}

export function ScenarioSummaryCard({
  items,
  onEdit,
}: {
  items: ReadonlyArray<SimulatorKpi>;
  onEdit: () => void;
}) {
  const theme = usePreviewTheme();
  const Edit = previewIcons.edit;
  return (
    <SectionCard title="Scenario Summary" trailing={<Button variant="tertiary" size="small" icon={<Edit size={14} color={theme.accent.foreground} />} onPress={onEdit}>Edit Scenario</Button>}>
      <View style={styles.summaryGrid}>
        {items.map((item) => <SimulatorKpiCell key={item.label} item={{ ...item, icon: item.icon || summaryIcon(item.label), color: item.color || summaryColor(item.label, theme) }} />)}
      </View>
    </SectionCard>
  );
}

export type SimulatorInfluence = {
  label: string;
  value: string;
  icon: PreviewSemanticIconName;
};

export function SimulatorInfluenceGrid({ items }: { items: ReadonlyArray<SimulatorInfluence> }) {
  const theme = usePreviewTheme();
  return (
    <View style={styles.influenceGrid}>
      {items.map((item) => {
        const Icon = previewIcons[item.icon];
        return (
          <View key={item.label} style={styles.influenceItem}>
            <View style={[styles.influenceIcon, { backgroundColor: theme.colors.surfaceNeutral }]}>
              <Icon size={15} color={theme.accent.foreground} />
            </View>
            <View>
              <PreviewText variant="label">{item.value}</PreviewText>
              <PreviewText variant="caption" tone="muted">{item.label}</PreviewText>
            </View>
          </View>
        );
      })}
    </View>
  );
}

type EditableScenario = PreviewSimulatorState;

export function EditScenarioComposer({
  scenario,
  onApply,
  onReset,
  onClose,
}: {
  scenario: PreviewSimulatorState;
  onApply: (next: EditableScenario) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const theme = usePreviewTheme();
  const [draft, setDraft] = useState<Record<keyof EditableScenario, string>>(() => ({
    horizonWeeks: String(scenario.horizonWeeks),
    currentWeightKg: String(scenario.currentWeightKg),
    targetWeightKg: String(scenario.targetWeightKg),
    calories: String(scenario.calories),
    proteinG: String(scenario.proteinG),
    carbsG: String(scenario.carbsG),
    fatG: String(scenario.fatG),
    activityLevel: scenario.activityLevel,
    execution: String(Math.round(scenario.execution * 100)),
    calorieBias: String(scenario.calorieBias),
    activityBias: String(scenario.activityBias),
    proteinBias: String(scenario.proteinBias),
    recoveryQuality: String(Math.round(scenario.recoveryQuality * 100)),
  }));

  const update = (key: keyof EditableScenario, value: string) => setDraft((current) => ({ ...current, [key]: value }));
  const apply = () => onApply({
    currentWeightKg: Number(draft.currentWeightKg) || scenario.currentWeightKg,
    targetWeightKg: Number(draft.targetWeightKg) || scenario.targetWeightKg,
    horizonWeeks: Math.max(1, Number(draft.horizonWeeks) || scenario.horizonWeeks),
    calories: Math.max(0, Number(draft.calories) || scenario.calories),
    proteinG: Math.max(0, Number(draft.proteinG) || scenario.proteinG),
    carbsG: Math.max(0, Number(draft.carbsG) || scenario.carbsG),
    fatG: Math.max(0, Number(draft.fatG) || scenario.fatG),
    activityLevel: draft.activityLevel || scenario.activityLevel,
    execution: Math.max(0, Math.min(1, (Number(draft.execution) || 0) / 100)),
    calorieBias: Number(draft.calorieBias) || 0,
    activityBias: Number(draft.activityBias) || 0,
    proteinBias: Number(draft.proteinBias) || 0,
    recoveryQuality: Math.max(0, Math.min(1, (Number(draft.recoveryQuality) || 0) / 100)),
  });

  return (
    <ModalComposerShell
      title="Edit Scenario"
      onClose={onClose}
      footer={<><Button fullWidth onPress={apply}>Update Simulation</Button><Button fullWidth variant="tertiary" onPress={onReset}>Reset to Current</Button></>}
    >
      <PreviewText variant="caption" tone="muted">Adjust this simulation only. Saved targets/profile are not modified.</PreviewText>
      <SectionCard title="Goal & Timeframe">
        <RecordRowShell leading={<previewIcons.weight size={17} color={theme.accent.foreground} />} title="Current weight" detail={`${scenario.currentWeightKg} kg`} />
        <FieldGrid minWidth={145}>
          <FormControl label="Target weight (kg)" value={draft.targetWeightKg} onChangeText={(value) => update('targetWeightKg', value)} keyboardType="decimal-pad" />
          <FormControl label="Simulation horizon (weeks)" value={draft.horizonWeeks} onChangeText={(value) => update('horizonWeeks', value)} keyboardType="numeric" />
        </FieldGrid>
      </SectionCard>
      <SectionCard title="Nutrition & Activity">
        <FieldGrid minWidth={145}>
          <FormControl label="Daily calories" value={draft.calories} onChangeText={(value) => update('calories', value)} keyboardType="numeric" />
          <FormControl label="Protein (g)" value={draft.proteinG} onChangeText={(value) => update('proteinG', value)} keyboardType="numeric" />
          <FormControl label="Carbs (g)" value={draft.carbsG} onChangeText={(value) => update('carbsG', value)} keyboardType="numeric" />
          <FormControl label="Fat (g)" value={draft.fatG} onChangeText={(value) => update('fatG', value)} keyboardType="numeric" />
        </FieldGrid>
        <PreviewText variant="label">Activity level</PreviewText>
        <SelectionChips
          values={[{ value: 'sedentary', label: 'Sedentary' }, { value: 'light', label: 'Light' }, { value: 'moderate', label: 'Moderate' }, { value: 'active', label: 'Active' }]}
          selected={(['sedentary', 'light', 'moderate', 'active'].includes(draft.activityLevel) ? draft.activityLevel : 'moderate') as 'sedentary' | 'light' | 'moderate' | 'active'}
          onChange={(value) => update('activityLevel', value)}
        />
      </SectionCard>
      <ExpandableSection title="Advanced Influences" defaultExpanded>
        <PreviewText variant="caption" tone="muted">Scenario assumptions only. They do not change saved profile or targets.</PreviewText>
        <FieldGrid minWidth={145}>
          <FormControl label="Execution (%)" value={draft.execution} onChangeText={(value) => update('execution', value)} keyboardType="numeric" />
          <FormControl label="Calorie bias" value={draft.calorieBias} onChangeText={(value) => update('calorieBias', value)} keyboardType="decimal-pad" />
          <FormControl label="Activity bias" value={draft.activityBias} onChangeText={(value) => update('activityBias', value)} keyboardType="decimal-pad" />
          <FormControl label="Protein bias" value={draft.proteinBias} onChangeText={(value) => update('proteinBias', value)} keyboardType="decimal-pad" />
          <FormControl label="Recovery quality (%)" value={draft.recoveryQuality} onChangeText={(value) => update('recoveryQuality', value)} keyboardType="numeric" />
        </FieldGrid>
      </ExpandableSection>
      <InsetSurface style={styles.simulationNotice}><previewIcons.info size={16} color={theme.status.info} /><PreviewText variant="caption" tone="muted" style={{ flex: 1 }}>Changes apply only to this simulation and do not modify saved profile or targets.</PreviewText></InsetSurface>
    </ModalComposerShell>
  );
}

const styles = StyleSheet.create({
  outlookHero: { justifyContent: 'space-between', gap: 7 },
  heroLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: previewSpacing.sm },
  eyebrow: { ...previewTextPresets.micro, letterSpacing: 0.4, fontWeight: '700' },
  outlookPrimary: { flexDirection: 'row', alignItems: 'stretch', gap: 7 },
  outlookPrimaryCompact: { flexDirection: 'column' },
  weightProjection: { flex: 1.2, minWidth: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 5 },
  outlookWeight: { ...previewTextPresets.metricValue },
  reachability: { flex: 0.9, minWidth: 0, borderRadius: previewRadii.lg, padding: 8, gap: 3 },
  reachabilityTitle: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  divider: { height: StyleSheet.hairlineWidth },
  kpiGrid: { flexDirection: 'row', gap: 4 },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  kpi: { flex: 1, minWidth: 82, alignItems: 'center', gap: 1 },
  kpiIcon: { width: 29, height: 29, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginBottom: 1 },
  kpiValue: { textAlign: 'center', ...previewTextPresets.fine },
  kpiLabel: { textAlign: 'center', ...previewTextPresets.fine },
  disclaimer: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: previewRadii.md, paddingHorizontal: previewSpacing.xs, paddingVertical: 7 },
  simulationNotice: { flexDirection: 'row', gap: previewSpacing.xs, borderRadius: previewRadii.md, padding: previewSpacing.sm },
  influenceGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: previewSpacing.xs },
  influenceItem: { minWidth: 108, flex: 1, flexDirection: 'row', alignItems: 'center', gap: 7 },
  influenceIcon: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
});
