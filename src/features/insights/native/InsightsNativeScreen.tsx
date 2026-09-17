import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import AdPlacement from '@/components/ads/AdPlacement';
import { NativeInsightsTrendChart } from '@/components/charts/native/NativeInsightsTrendChart';
import { FormScrollView, Select, Text } from '@/components/primitives';
import { mobileLayoutTokens, spacingTokens } from '@/design/tokens';
import { getTodayKey } from '@/lib/utils/date';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useDailyLogStore } from '@/stores/dailyLogStore';
import { useProfileStore } from '@/stores/profileStore';
import { useProgramPhaseStore } from '@/stores/programPhaseStore';
import { useTargetStore } from '@/stores/targetStore';
import { useWeightLogStore } from '@/stores/weightLogStore';
import { buildInsightsAnalysisModel } from '@/features/insights/lib/insightsAnalysis';
import { buildInsightsHighlightCards, buildInsightsTrendCards } from '@/features/insights/lib/insightsViewModel';
import { computeEnginePhysiology } from '@/core/engine/indexPublic';
import { formatIsoDate } from '@/features/native/lib/nativeFeatureUtils';
import {
  GroupedSection,
  MetricStrip,
  NativeEmptyState,
  SegmentedControl,
} from '@/features/native/components/NativeScreenComponents';

type InsightsRange = '7' | '30' | '90';

const RANGE_OPTIONS: readonly { label: string; value: InsightsRange }[] = [
  { label: '7 days', value: '7' },
  { label: '30 days', value: '30' },
  { label: '90 days', value: '90' },
];

function getDateRange(days: number) {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - Math.max(0, days - 1));
  return { startDate: formatIsoDate(start), endDate: getTodayKey() };
}

function guidanceTone(tone?: string) {
  if (tone === 'warning' || tone === 'danger') return 'danger' as const;
  if (tone === 'positive' || tone === 'success') return 'success' as const;
  return 'secondary' as const;
}

export default function InsightsNativeScreen() {
  const session = useAuthSession();
  const uid = session.user?.uid || '';
  const historyDays = useDailyLogStore((state) => state.historyDays || []);
  const profile = useProfileStore((state) => state.profile?.profile || {});
  const loadHistoryDays = useDailyLogStore((state) => state.loadHistoryDays);
  const activeTarget = useTargetStore((state) => state.activeTarget);
  const weightLogs = useWeightLogStore((state) => state.weightLogs || []);
  const loadWeightLogs = useWeightLogStore((state) => state.loadWeightLogs);
  const programPhases = useProgramPhaseStore((state) => state.programPhases || []);
  const loadProgramPhases = useProgramPhaseStore((state) => state.loadProgramPhases);
  const [selectedRange, setSelectedRange] = useState<InsightsRange>('30');
  const [selectedTrendId, setSelectedTrendId] = useState('');
  const range = useMemo(() => getDateRange(Number(selectedRange)), [selectedRange]);

  useEffect(() => {
    if (!uid) return;
    void loadHistoryDays(uid, Number(selectedRange), { startDayKey: range.startDate, endDayKey: range.endDate });
    void loadWeightLogs(uid, { limit: Math.max(45, Number(selectedRange) + 15), quiet: true });
    void loadProgramPhases(uid, { quiet: true });
  }, [loadHistoryDays, loadProgramPhases, loadWeightLogs, range.endDate, range.startDate, selectedRange, uid]);

  const physiology = useMemo(() => computeEnginePhysiology(profile), [profile]);
  const highlights = useMemo(() => buildInsightsHighlightCards({ historyDays, activeTarget, range }), [activeTarget, historyDays, range]);
  const trends = useMemo(() => buildInsightsTrendCards({ historyDays, activeTarget, range, physiology }), [activeTarget, historyDays, physiology, range]);
  const analysis = useMemo(() => buildInsightsAnalysisModel({ historyDays, activeTarget, range }), [activeTarget, historyDays, range]);
  const latestWeight = weightLogs[0]?.weightKg || null;
  const trendOptions = useMemo(() => trends.map((trend: any, index: number) => ({
    label: String(trend.title || `Trend ${index + 1}`),
    value: String(trend.id || index),
  })), [trends]);

  useEffect(() => {
    if (!trendOptions.length) {
      setSelectedTrendId('');
      return;
    }
    if (!trendOptions.some((option) => option.value === selectedTrendId)) setSelectedTrendId(trendOptions[0].value);
  }, [selectedTrendId, trendOptions]);

  const selectedTrend = trends.find((trend: any, index: number) => String(trend.id || index) === selectedTrendId) || trends[0] || null;
  const summaryItems = highlights.slice(0, 3).map((item: any, index: number) => ({
    label: String(item.title || item.label || `Metric ${index + 1}`),
    value: String(item.value ?? item.status ?? '—'),
    tone: item.tone === 'positive' ? 'success' as const : item.tone === 'warning' ? 'danger' as const : 'primary' as const,
  }));
  if (!summaryItems.length) {
    summaryItems.push(
      { label: 'Logged days', value: String(historyDays.length), tone: 'primary' },
      { label: 'Latest weight', value: latestWeight ? `${Number(latestWeight).toFixed(1)} kg` : '—', tone: 'primary' },
      { label: 'Program phases', value: String(programPhases.length), tone: 'primary' },
    );
  }

  const guidanceCards = Array.isArray(analysis.smartCards) ? analysis.smartCards.slice(0, 4) : [];

  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <SegmentedControl value={selectedRange} options={RANGE_OPTIONS} onValueChange={setSelectedRange} accessibilityLabel="Insights range" />

      <View style={styles.section}>
        <Text variant="sectionHeading">Summary</Text>
        <MetricStrip items={summaryItems} />
      </View>

      {selectedTrend ? (
        <View style={styles.section}>
          <Text variant="sectionHeading">Trends</Text>
          {trendOptions.length > 1 ? <Select label="Metric" value={selectedTrendId} options={trendOptions} onValueChange={setSelectedTrendId} /> : null}
          <NativeInsightsTrendChart card={selectedTrend} />
        </View>
      ) : null}

      {guidanceCards.length ? (
        <GroupedSection title="Guidance" detail="What your selected range suggests">
          {guidanceCards.map((card: any, index: number) => (
            <View key={String(card.id || index)} style={styles.guidanceRow}>
              <View style={styles.guidanceCopy}>
                <Text variant="rowTitle">{String(card.title || 'Insight')}</Text>
                {card.description ? <Text variant="rowDetail" tone="secondary">{String(card.description)}</Text> : null}
              </View>
              {card.status ? <Text variant="rowDetail" tone={guidanceTone(card.tone)}>{String(card.status)}</Text> : null}
            </View>
          ))}
        </GroupedSection>
      ) : historyDays.length === 0 ? (
        <NativeEmptyState title="Not enough data yet" message="Keep logging food and weight so fitmacros can build meaningful trends and guidance." />
      ) : null}

      <AdPlacement placementKey="insightsMain" />
      <Text variant="caption" tone="secondary">Insights use your selected range, active targets, weight history, and logged nutrition data.</Text>
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacingTokens.xl,
    paddingHorizontal: mobileLayoutTokens.pageGutter,
    paddingTop: spacingTokens.lg,
    paddingBottom: spacingTokens.xxl * 2,
  },
  section: { gap: spacingTokens.md },
  guidanceRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacingTokens.md,
    minHeight: 48,
    paddingHorizontal: spacingTokens.md,
    paddingVertical: spacingTokens.md,
  },
  guidanceCopy: { flex: 1, gap: spacingTokens.xs },
});
