import { useEffect, useMemo, useState } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { DateTimeField } from '@/components/primitives';
import AdPlacement from '@/components/ads/AdPlacement';
import { NativeInsightsTrendChart } from '@/components/charts/native/NativeInsightsTrendChart';
import { useAuthUser } from '@/runtime/auth/useProductUser';
import { useHistoryDays, useHistoryLoading, useHistoryError, useLoadHistoryDaysAction } from '@/stores/dailyLogStore.selectors';
import { useLoadWeightLogsAction } from '@/stores/weightLogStore.selectors';
import { useLoadProgramPhasesAction } from '@/stores/programPhaseStore.selectors';
import { useEngineTargetState } from '@/stores/targetStore.selectors';
import { usePremiumGateState } from '@/stores/billingStore.selectors';
import { featureKeys } from '@/domain/features';
import { getPresetDateRange, getInclusiveDayCount, normalizeDateRange } from '@/lib/utils/dateRange';
import { formatIsoDate, parseIsoDate } from '@/features/native/lib/nativeFeatureUtils';
import { trackBrainSurfaceSuppression } from '@/lib/observability/brainTelemetry';
import { Action, Choices, Copy, Panel, Sheet, experienceStyles as styles } from '@/features/protected/universal/ExperiencePrimitives';
import usePremiumPrompt from '@/features/protected/universal/useExperiencePremiumPrompt';
import { buildInsightsHighlightCards, buildInsightsTrendCards } from '../lib/insightsViewModel';
import { buildInsightsAnalysisModel } from '../lib/insightsAnalysis';
import { INSIGHTS_RANGE_FILTERS } from '../lib/insightsRanges';
import useProgressEngine from './useProgressEngine';

export default function ProgressScreen() {
  const user = useAuthUser();
  const historyDays = useHistoryDays();
  const loading = useHistoryLoading();
  const error = useHistoryError();
  const loadHistoryDays = useLoadHistoryDaysAction();
  const loadWeightLogs = useLoadWeightLogsAction();
  const loadProgramPhases = useLoadProgramPhasesAction();
  const targetState = useEngineTargetState();
  const engine = useProgressEngine(user?.uid || '');
  const gate = usePremiumGateState(featureKeys.charts);
  const { openPremiumPrompt, premiumPromptModal } = usePremiumPrompt('insights-range');
  const [preset, setPreset] = useState('7');
  const [customOpen, setCustomOpen] = useState(false);
  const [custom, setCustom] = useState(() => getPresetDateRange('7', historyDays));
  const [draft, setDraft] = useState(custom);
  const [rangeError, setRangeError] = useState('');
  const [trendId, setTrendId] = useState('');
  const range = useMemo(() => preset === 'custom' ? normalizeDateRange(custom.startDate, custom.endDate, historyDays) : getPresetDateRange(preset, historyDays), [custom, historyDays, preset]);
  useEffect(() => {
    if (!user?.uid || !range.startDate || !range.endDate) return;
    const dayCount = getInclusiveDayCount(range.startDate, range.endDate);
    void loadHistoryDays(user.uid, dayCount, { startDayKey: range.startDate, endDayKey: range.endDate });
    void loadWeightLogs(user.uid, { limit: Math.max(dayCount + 14, 30) });
    void loadProgramPhases(user.uid);
  }, [user?.uid, range.startDate, range.endDate, loadHistoryDays, loadWeightLogs, loadProgramPhases]);
  const highlights = useMemo(() => buildInsightsHighlightCards({ historyDays, activeTarget: targetState.active, range }), [historyDays, targetState.active, range]);
  const trends = useMemo(() => buildInsightsTrendCards({ historyDays, activeTarget: targetState.active, range, physiology: engine?.physiology }), [historyDays, targetState.active, range, engine?.physiology]);
  const analysis = useMemo(() => buildInsightsAnalysisModel({ historyDays, activeTarget: targetState.active, range, engineOutput: Platform.OS === 'web' ? engine : null }), [historyDays, targetState.active, range, engine]);
  useEffect(() => { trackBrainSurfaceSuppression('insights', analysis.guidanceSuppression); }, [analysis.guidanceSuppression]);
  const trend = trends.find(item => item.id === trendId) || trends[0];
  function selectRange(value) {
    if (value !== '7' && (!gate.ready || !gate.allowed)) { if (gate.ready) openPremiumPrompt(featureKeys.charts, { title: 'Longer insight ranges', description: 'Explore longer ranges with Premium. Your weekly insights are always available.' }); return; }
    if (value === 'custom') { setDraft(range); setRangeError(''); setCustomOpen(true); } else setPreset(value);
  }
  return <><ScrollView scrollEnabled={Platform.OS !== 'web'} contentContainerStyle={styles.page}><Copy large>See the bigger picture.</Copy><Copy muted>Patterns, progress, and a little perspective on your everyday choices.</Copy><Choices label="Date range" value={preset} options={INSIGHTS_RANGE_FILTERS.map(item => ({ key: item.preset, label: item.label }))} onChange={selectRange} /><Copy muted>{range.startDate} — {range.endDate}</Copy>{loading ? <Copy>Updating your insights…</Copy> : null}{error ? <Copy>{error}</Copy> : null}<View style={{ gap: 12 }}>{highlights.map(item => <Panel key={item.id || item.title}><Copy muted>{item.title || item.label}</Copy><Copy large>{String(item.value ?? item.status ?? '—')}</Copy>{item.subtitle || item.description ? <Copy muted>{item.subtitle || item.description}</Copy> : null}</Panel>)}</View>
    {trend ? <><Choices label="Explore a trend" value={trend.id} options={trends.map(item => ({ key: item.id, label: item.title }))} onChange={setTrendId} /><NativeInsightsTrendChart card={trend} /></> : null}
    <Copy large>What it means</Copy>{analysis.smartCards?.length ? analysis.smartCards.map((item, index) => <Panel key={item.id || index}><Copy>{item.title}</Copy>{item.status ? <Copy muted>{item.status}</Copy> : null}<Copy muted>{item.description || item.body || ''}</Copy>{item.detail ? <Copy muted>{item.detail}</Copy> : null}</Panel>) : <Panel><Copy>Keep logging to build a clearer picture.</Copy><Copy muted>More complete days help fitmacros identify meaningful patterns.</Copy></Panel>}
    <AdPlacement placementKey="insightsMain" /></ScrollView>
    <Sheet open={customOpen} title="Explore a date range" onClose={() => setCustomOpen(false)}><DateTimeField label="From" value={parseIsoDate(draft.startDate, new Date())} onValueChange={date => setDraft(value => ({ ...value, startDate: formatIsoDate(date) }))} /><DateTimeField label="To" value={parseIsoDate(draft.endDate, new Date())} onValueChange={date => setDraft(value => ({ ...value, endDate: formatIsoDate(date) }))} />{rangeError ? <Copy>{rangeError}</Copy> : null}<Action primary label="Explore this range" onPress={() => { if (!gate.allowed) { setCustomOpen(false); openPremiumPrompt(featureKeys.charts); return; } if (!draft.startDate || !draft.endDate || draft.startDate > draft.endDate) { setRangeError('Choose a valid start and end date.'); return; } setCustom(draft); setPreset('custom'); setCustomOpen(false); }} /></Sheet>{premiumPromptModal}
  </>;
}
