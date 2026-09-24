import { useAuthUser } from '@/runtime/auth/useProductUser';
import { useEffect, useMemo, useState } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { DateTimeField } from '@/components/primitives';
import { NativeProjectionChart } from '@/components/charts/native/NativeProjectionChart';
import { useSavedProfile } from '@/stores/profileStore.selectors';
import { useHistoryDays, useLoadHistoryDaysAction } from '@/stores/dailyLogStore.selectors';
import { usePremiumGateState } from '@/stores/billingStore.selectors';
import { featureKeys } from '@/domain/features';
import { limitNumericInput } from '@/lib/forms/inputBounds';
import { formatIsoDate, parseIsoDate } from '@/features/native/lib/nativeFeatureUtils';
import { buildEngineProjectionReportViewModel, buildEngineProjectionWeeklyPathTables, PROJECTION_BIAS_MIN_PERCENT, PROJECTION_BIAS_MAX_PERCENT } from '@/core/engine/indexPublic';
import { Action, Choices, Copy, Field, Panel, Sheet, experienceStyles as styles } from '@/features/protected/universal/ExperiencePrimitives';
import usePremiumPrompt from '@/features/protected/universal/useExperiencePremiumPrompt';
import useProjectionScenarioController from '../useProjectionScenarioController';
import { exportProjectionReportToPdf } from '../lib/projectionReportPdf';

const num = value => Number.isFinite(Number(value)) ? String(Math.round(Number(value) * 10) / 10) : '—';
const bodyFields = [['heightCm', 'Height (cm)', 'heightCm'], ['currentWeightKg', 'Current weight (kg)', 'weightKg'], ['targetWeightKg', 'Target weight (kg)', 'weightKg']];
const macroFields = [['calories', 'Calories', 'targetCalories'], ['proteinInput', 'Protein (g)', 'targetProteinG'], ['carbsInput', 'Carbs (g)', 'targetCarbsG'], ['fatInput', 'Fat (g)', 'targetFatG']];
const activities = ['sedentary', 'light', 'moderate', 'active', 'very_active'].map(key => ({ key, label: key.replace('_', ' ') }));

export default function PlanningScreen() {
  const user = useAuthUser();
  const loadHistory = useLoadHistoryDaysAction();
  useEffect(() => { if (user?.uid) void loadHistory(user.uid, 90); }, [user?.uid, loadHistory]);
  const savedProfile = useSavedProfile();
  const historyDays = useHistoryDays();
  const c = useProjectionScenarioController({ savedProfile, historyDays });
  const gate = usePremiumGateState(featureKeys.simulator);
  const exportGate = usePremiumGateState(featureKeys.exports);
  const { openPremiumPrompt, premiumPromptModal } = usePremiumPrompt('projection-export');
  const [editing, setEditing] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const s = c.simulation;
  const report = useMemo(() => buildEngineProjectionReportViewModel({ scenario: c.projectionScenario, ...s }), [c.projectionScenario, s]);
  const tables = useMemo(() => buildEngineProjectionWeeklyPathTables({ scenarios: s.scenarios || { adaptive: { points: s.checkpoints } }, macroPlan: s.macroPlan }), [s]);
  const [tableId, setTableId] = useState('');
  const table = tables.find(item => item.id === tableId) || tables[0];
  async function exportPdf() {
    if (exporting || !exportGate.ready) return;
    if (!exportGate.allowed) { openPremiumPrompt(featureKeys.exports, { title: 'Export PDF', description: 'Export projection reports with Premium.' }); return; }
    setExporting(true); setExportError('');
    try { await exportProjectionReportToPdf({ scenario: c.projectionScenario, ...s, plateau: report.displayPlateau, sensitivities: report.displaySensitivities, insights: report.displayInsights }); }
    catch { setExportError('Unable to export this report. Please try again.'); }
    finally { setExporting(false); }
  }
  if (!gate.allowed) return <ScrollView contentContainerStyle={styles.page}><Copy large>A little foresight.</Copy><Panel><Copy>Explore how nutrition and activity could shape your progress.</Copy><Copy muted>{!gate.ready ? 'Checking your plan…' : 'The projection simulator is included with Premium.'}</Copy>{gate.ready ? <Action primary label="Explore Premium" onPress={() => router.navigate('/premium')} /> : null}</Panel></ScrollView>;
  return <><ScrollView scrollEnabled={Platform.OS !== 'web'} contentContainerStyle={styles.page}><Copy large>A little foresight.</Copy><Copy muted>Explore possibilities using your profile and nutrition targets. Your saved targets stay unchanged.</Copy><Panel><Copy muted>Projected weight at the end of your scenario</Copy><Copy large>{num(s.metrics.projectedWeightAtHorizon)} kg</Copy><Copy muted>Expected weekly change {num(s.metrics.expectedWeeklyChange)} kg · {s.referenceMetrics.horizonWeeks || c.scenario.customWeeks} weeks</Copy><Copy>Current {num(c.scenario.currentWeightKg)} kg → Goal {num(c.scenario.targetWeightKg)} kg</Copy><View style={styles.row}><Action primary label="Edit scenario" onPress={() => setEditing(true)} /><Action label="Full report" onPress={() => setReportOpen(true)} /></View></Panel><NativeProjectionChart chart={s.chart} scenario={c.projectionScenario} />{c.targetValidation.errors.length ? <Panel><Copy>{c.targetValidation.errors.join(' ')}</Copy><Copy muted>The chart shows your baseline until these inputs are corrected.</Copy></Panel> : null}{s.insights.map((item, index) => <Panel key={item.id || index}><Copy>{item.title}</Copy><Copy muted>{item.description || item.body}</Copy></Panel>)}</ScrollView>
    <Sheet open={editing} title="Your what-if scenario" onClose={() => setEditing(false)} footer={<Action primary label="See projection" onPress={() => setEditing(false)} />}><Copy muted>Changing body or activity inputs recalculates the recommended nutrition inputs using the existing model.</Copy><DateTimeField label="Birth date" value={parseIsoDate(c.scenario.birthDate)} maximumDate={new Date()} onValueChange={date => c.updateField('birthDate', formatIsoDate(date))} /><Choices label="Sex" value={c.scenario.sex} options={[{ key: 'male', label: 'Male' }, { key: 'female', label: 'Female' }]} onChange={value => c.updateField('sex', value)} />{bodyFields.map(([key, label, bound]) => <Field key={key} label={label} numeric value={String(c.scenario[key] ?? '')} onChange={value => c.updateField(key, limitNumericInput(value, bound))} />)}<Choices label="Activity" value={c.scenario.activityLevel} options={activities} onChange={value => c.updateField('activityLevel', value)} /><Copy muted>BMR {num(s.referenceMetrics.bmr)} kcal · TDEE {num(s.referenceMetrics.tdee)} kcal</Copy><Copy large>Nutrition</Copy>{macroFields.map(([key, label, bound]) => <Field key={key} label={label} numeric value={String(c.scenario[key] ?? '')} onChange={value => c.updateField(key, limitNumericInput(value, bound))} />)}<Copy large>Assumptions</Copy>{[['customWeeks', 'Weeks', 1, 52], ['execution', 'Execution (%)', 0, 100], ['calorieBias', 'Calorie bias (%)', PROJECTION_BIAS_MIN_PERCENT, PROJECTION_BIAS_MAX_PERCENT], ['activityBias', 'Activity bias (%)', PROJECTION_BIAS_MIN_PERCENT, PROJECTION_BIAS_MAX_PERCENT], ['proteinBias', 'Protein bias (%)', PROJECTION_BIAS_MIN_PERCENT, PROJECTION_BIAS_MAX_PERCENT], ['recoveryQuality', 'Recovery quality (%)', 0, 100]].map(([key, label, min, max]) => <Field key={key} label={label} numeric value={String(c.scenario[key] ?? (key === 'customWeeks' ? 12 : 0))} helper={`${min} to ${max}`} onChange={value => { if (value === '' || value === '-') c.updateField(key, value); else if (Number.isFinite(Number(value))) c.updateField(key, Math.min(max, Math.max(min, Number(value)))); }} />)}{c.targetValidation.errors.length ? <Copy>{c.targetValidation.errors.join(' ')}</Copy> : null}<Action label="Reset to my profile" onPress={() => c.setScenario(c.baselineScenario)} /></Sheet>
    <Sheet open={reportOpen} title="Your projection report" onClose={() => setReportOpen(false)}><Action label={exporting ? 'Preparing PDF…' : 'Export PDF'} onPress={exportPdf} disabled={exporting || !exportGate.ready} />{exportError ? <Copy>{exportError}</Copy> : null}<Panel><Copy large>Inputs</Copy><Copy>Age {c.scenario.age} · {c.scenario.sex} · {num(c.scenario.heightCm)} cm · {c.scenario.activityLevel}</Copy><Copy>{num(c.scenario.currentWeightKg)} kg → {num(c.scenario.targetWeightKg)} kg</Copy><Copy>BMR {num(s.referenceMetrics.bmr)} kcal · TDEE {num(s.referenceMetrics.tdee)} kcal</Copy><Copy>Protein {num(s.macroPlan.proteinG)}g · Carbs {num(s.macroPlan.carbsG)}g · Fat {num(s.macroPlan.fatG)}g</Copy><Copy>Adaptive intake {num(s.metrics.averageAdaptiveIntake)} kcal</Copy><Copy muted>Execution {num(c.scenario.execution)}% · Recovery {num(c.scenario.recoveryQuality)}%</Copy><Copy muted>Calorie bias {num(c.scenario.calorieBias)}% · Activity bias {num(c.scenario.activityBias)}% · Protein bias {num(c.scenario.proteinBias)}%</Copy></Panel><Copy large>Compare the paths</Copy><Copy muted>{report.pathComparisonRead}</Copy>{report.pathComparison.map(path => <Panel key={path.id}><Copy>{path.label} · {path.feasibility}</Copy><Copy muted>{path.description}</Copy><Copy>Ending {num(path.endingWeight)} kg · Gap {num(path.gapToTarget)} kg</Copy><Copy muted>Average intake {num(path.averageIntake)} kcal · Balance {num(path.averageBalance)} kcal · Weekly change {num(path.averageWeeklyChange)} kg</Copy></Panel>)}<Copy large>How it’s estimated</Copy>{report.methodology.map(item => <Panel key={item.title}><Copy>{item.title}</Copy><Copy muted>{item.body}</Copy></Panel>)}<Copy large>Coach view</Copy>{report.displayInsights.map((item, index) => <Panel key={index}><Copy>{item.title}</Copy><Copy muted>{item.body || item.description}</Copy></Panel>)}<Copy large>What makes a difference</Copy>{report.displaySensitivities.map(item => <Panel key={item.id}><Copy>{item.label} · {item.impact}</Copy><Copy muted>{item.detail}</Copy></Panel>)}<Panel><Copy>Plateau watch · {report.displayPlateau.label}</Copy>{report.displayPlateau.reasons.map(reason => <Copy key={reason} muted>{reason}</Copy>)}{s.targetDatePlan ? <Copy muted>{s.targetDatePlan.realismLabel}: {s.targetDatePlan.detail}</Copy> : null}</Panel><Copy large>Your weekly path</Copy><Choices label="Projection path" value={table?.id || ''} options={tables.map(item => ({ key: item.id, label: item.label }))} onChange={setTableId} />{table?.rows?.map((point, index) => <Panel key={index}><Copy>{point.label} · {num(point.weight)} kg</Copy><Copy muted>Weekly change {num(point.weeklyChange)} kg · Goal gap {num(point.distanceFromGoal)} kg</Copy><Copy muted>TDEE {num(point.tdee)} · Intake {num(point.intake)} · Balance {num(point.dailyBalance)} kcal</Copy><Copy muted>Protein {num(point.macros?.proteinG)}g · Carbs {num(point.macros?.carbsG)}g · Fat {num(point.macros?.fatG)}g</Copy></Panel>)}</Sheet>{premiumPromptModal}
  </>;
}
