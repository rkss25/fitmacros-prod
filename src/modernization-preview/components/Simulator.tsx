import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { previewIcons, type PreviewSemanticIconName } from '../foundation/icons';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { PreviewSimulatorState } from '../state/types';
import { Button } from './Button';
import { HeroCard, SectionCard } from './Cards';
import { ExpandableSection } from './Expandable';
import { FormControl } from './FormControl';
import { ComposerLayout } from './Overlays';
import { PreviewText } from './PreviewText';
import { RecordRowShell } from './Records';
import { SelectionChips } from './Controls';

export type SimulatorKpi = { label: string; value: string; icon?: PreviewSemanticIconName; color?: string };

function SimulatorKpiCell({ item }: { item: SimulatorKpi }) {
  const theme = usePreviewTheme();
  const Icon = item.icon ? previewIcons[item.icon] : previewIcons.activity;
  const color = item.color || theme.accent.foreground;
  return (
    <View style={styles.kpi}>
      <View style={[styles.kpiIcon, { backgroundColor: `${color}18` }]}><Icon size={17} color={color} /></View>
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
  const { width } = useWindowDimensions();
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
        <View style={[styles.reachability, { backgroundColor: theme.accent.surface }]}>
          <View style={styles.reachabilityTitle}><Status size={17} color={theme.accent.foreground} /><PreviewText variant="label" style={{ color: theme.accent.foreground, flexShrink: 1 }}>{status}</PreviewText></View>
          <PreviewText variant="caption" tone="muted">Based on the current scenario and assumptions.</PreviewText>
        </View>
      </View>
      <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />
      <View style={styles.kpiGrid}>{kpis.map((item) => <SimulatorKpiCell key={item.label} item={item} />)}</View>
      <View style={[styles.disclaimer, { backgroundColor: theme.colors.surfaceSoft }]}><Info size={15} color={theme.status.info} /><PreviewText variant="caption" tone="muted" style={{ flex: 1 }}>{disclaimer}</PreviewText></View>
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
    <ComposerLayout
      title="Edit Scenario"
      onClose={onClose}
      footer={<><Button fullWidth onPress={apply}>Update Simulation</Button><Button fullWidth variant="tertiary" onPress={onReset}>Reset to Current</Button></>}
    >
      <PreviewText variant="caption" tone="muted">Adjust this simulation only. Saved targets/profile are not modified.</PreviewText>
      <SectionCard title="Goal & Timeframe">
        <RecordRowShell leading={<previewIcons.weight size={17} color={theme.accent.foreground} />} title="Current weight" detail={`${scenario.currentWeightKg} kg`} />
        <View style={styles.twoColumn}>
          <View style={styles.flexField}><FormControl label="Target weight (kg)" value={draft.targetWeightKg} onChangeText={(value) => update('targetWeightKg', value)} keyboardType="decimal-pad" /></View>
          <View style={styles.flexField}><FormControl label="Simulation horizon (weeks)" value={draft.horizonWeeks} onChangeText={(value) => update('horizonWeeks', value)} keyboardType="numeric" /></View>
        </View>
      </SectionCard>
      <SectionCard title="Nutrition & Activity">
        <View style={styles.twoColumn}>
          <View style={styles.flexField}><FormControl label="Daily calories" value={draft.calories} onChangeText={(value) => update('calories', value)} keyboardType="numeric" /></View>
          <View style={styles.flexField}><FormControl label="Protein (g)" value={draft.proteinG} onChangeText={(value) => update('proteinG', value)} keyboardType="numeric" /></View>
          <View style={styles.flexField}><FormControl label="Carbs (g)" value={draft.carbsG} onChangeText={(value) => update('carbsG', value)} keyboardType="numeric" /></View>
          <View style={styles.flexField}><FormControl label="Fat (g)" value={draft.fatG} onChangeText={(value) => update('fatG', value)} keyboardType="numeric" /></View>
        </View>
        <PreviewText variant="label">Activity level</PreviewText>
        <SelectionChips
          values={[{ value: 'sedentary', label: 'Sedentary' }, { value: 'light', label: 'Light' }, { value: 'moderate', label: 'Moderate' }, { value: 'active', label: 'Active' }]}
          selected={(['sedentary', 'light', 'moderate', 'active'].includes(draft.activityLevel) ? draft.activityLevel : 'moderate') as 'sedentary' | 'light' | 'moderate' | 'active'}
          onChange={(value) => update('activityLevel', value)}
        />
      </SectionCard>
      <ExpandableSection title="Advanced Influences" defaultExpanded>
        <PreviewText variant="caption" tone="muted">Scenario assumptions only. They do not change saved profile or targets.</PreviewText>
        <View style={styles.twoColumn}>
          <View style={styles.flexField}><FormControl label="Execution (%)" value={draft.execution} onChangeText={(value) => update('execution', value)} keyboardType="numeric" /></View>
          <View style={styles.flexField}><FormControl label="Calorie bias" value={draft.calorieBias} onChangeText={(value) => update('calorieBias', value)} keyboardType="decimal-pad" /></View>
          <View style={styles.flexField}><FormControl label="Activity bias" value={draft.activityBias} onChangeText={(value) => update('activityBias', value)} keyboardType="decimal-pad" /></View>
          <View style={styles.flexField}><FormControl label="Protein bias" value={draft.proteinBias} onChangeText={(value) => update('proteinBias', value)} keyboardType="decimal-pad" /></View>
          <View style={styles.flexField}><FormControl label="Recovery quality (%)" value={draft.recoveryQuality} onChangeText={(value) => update('recoveryQuality', value)} keyboardType="numeric" /></View>
        </View>
      </ExpandableSection>
      <View style={[styles.simulationNotice, { backgroundColor: theme.colors.surfaceSoft }]}><previewIcons.info size={16} color={theme.status.info} /><PreviewText variant="caption" tone="muted" style={{ flex: 1 }}>Changes apply only to this simulation and do not modify saved profile or targets.</PreviewText></View>
    </ComposerLayout>
  );
}

const styles = StyleSheet.create({
  outlookHero: { justifyContent: 'space-between', gap: 7 },
  heroLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: previewSpacing.sm },
  eyebrow: { fontSize: 9, lineHeight: 12, letterSpacing: 0.4, fontWeight: '700' },
  outlookPrimary: { flexDirection: 'row', alignItems: 'stretch', gap: 7 },
  outlookPrimaryCompact: { flexDirection: 'column' },
  weightProjection: { flex: 1.2, minWidth: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 5 },
  outlookWeight: { fontSize: 20, lineHeight: 23 },
  reachability: { flex: 0.9, minWidth: 0, borderRadius: previewRadii.lg, padding: 8, gap: 3 },
  reachabilityTitle: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  divider: { height: StyleSheet.hairlineWidth },
  kpiGrid: { flexDirection: 'row', gap: 4 },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  kpi: { flex: 1, minWidth: 82, alignItems: 'center', gap: 1 },
  kpiIcon: { width: 29, height: 29, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginBottom: 1 },
  kpiValue: { textAlign: 'center', fontSize: 10.5, lineHeight: 13 },
  kpiLabel: { textAlign: 'center', fontSize: 10.5, lineHeight: 14 },
  disclaimer: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: previewRadii.md, paddingHorizontal: previewSpacing.xs, paddingVertical: 7 },
  twoColumn: { flexDirection: 'row', flexWrap: 'wrap', gap: previewSpacing.sm },
  flexField: { flex: 1, minWidth: 145 },
  simulationNotice: { flexDirection: 'row', gap: previewSpacing.xs, borderRadius: previewRadii.md, padding: previewSpacing.sm },
});
