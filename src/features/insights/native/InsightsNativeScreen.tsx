import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { VirtualizedScreenList } from '@/components/lists';
import AdPlacement from '@/components/ads/AdPlacement';
import { NativeInsightsTrendChart } from '@/components/charts/native/NativeInsightsTrendChart';
import { Card, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { getTodayKey } from '@/lib/utils/date';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useDailyLogStore } from '@/stores/dailyLogStore';
import { useProfileStore } from '@/stores/profileStore';
import { useProgramPhaseStore } from '@/stores/programPhaseStore';
import { useTargetStore } from '@/stores/targetStore';
import { useWeightLogStore } from '@/stores/weightLogStore';
import { buildInsightsHighlightCards, buildInsightsTrendCards } from '@/features/insights/lib/insightsViewModel';
import { computeEnginePhysiology } from '@/core/engine/indexPublic';
import { formatIsoDate } from '@/features/native/lib/nativeFeatureUtils';
import { NativeEmptyState, NativeMetricGrid, NativeScreenHeader } from '@/features/native/components/NativeScreenComponents';

function getThirtyDayRange() {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 29);
  return { startDate: formatIsoDate(start), endDate: getTodayKey() };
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
  const range = useMemo(getThirtyDayRange, []);

  useEffect(() => {
    if (!uid) return;
    void loadHistoryDays(uid, 30, { startDayKey: range.startDate, endDayKey: range.endDate });
    void loadWeightLogs(uid, { limit: 45, quiet: true });
    void loadProgramPhases(uid, { quiet: true });
  }, [loadHistoryDays, loadProgramPhases, loadWeightLogs, range.endDate, range.startDate, uid]);

  const physiology = useMemo(() => computeEnginePhysiology(profile), [profile]);
  const highlights = useMemo(() => buildInsightsHighlightCards({ historyDays, activeTarget, range }), [activeTarget, historyDays, range]);
  const trends = useMemo(() => buildInsightsTrendCards({ historyDays, activeTarget, range, physiology }), [activeTarget, historyDays, physiology, range]);
  const latestWeight = weightLogs[0]?.weightKg || null;
  const items = [...highlights.map((item: any) => ({ type: 'highlight', ...item })), ...trends.map((item: any) => ({ type: 'trend', ...item }))];

  return (
    <VirtualizedScreenList
      data={items}
      performanceProfile="feed"
      keyExtractor={(item: any, index) => String(item?.id || `${item?.type}-${index}`)}
      renderItem={({ item }: any) => item.type === 'trend' ? (
        <NativeInsightsTrendChart card={item} />
      ) : (
        <Card variant="subtle" style={styles.card}>
          <View style={styles.row}>
            <Text variant="sectionTitle">{String(item.title || 'Insight')}</Text>
            {item.status ? <Text variant="caption" tone={item.tone === 'warning' ? 'danger' : item.tone === 'positive' ? 'success' : 'accent'}>{String(item.status)}</Text> : null}
          </View>
          {item.value !== undefined ? <Text variant="metric">{String(item.value)}</Text> : null}
          {item.subtitle ? <Text tone="secondary">{String(item.subtitle)}</Text> : null}
        </Card>
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListHeaderComponent={<View style={styles.header}>
        <NativeScreenHeader title="Insights" subtitle="30-day signals from your real logging history." />
        <AdPlacement placementKey="insightsMain" />
        <NativeMetricGrid items={[
          { label: 'Logged days', value: historyDays.length },
          { label: 'Latest weight', value: latestWeight ? `${Number(latestWeight).toFixed(1)} kg` : '—' },
          { label: 'Program phases', value: programPhases.length },
        ]} />
        <Text variant="caption" tone="secondary">These summaries use your selected range, targets, weight history, and logged nutrition data.</Text>
      </View>}
      ListEmptyComponent={<NativeEmptyState title="Not enough data yet" message="Keep logging food and weight so fitmacros can build meaningful trends." />}
      contentContainerStyle={styles.content}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: spacingTokens.page, paddingBottom: spacingTokens.xxl * 2 },
  header: { gap: spacingTokens.lg, marginBottom: spacingTokens.md },
  card: { gap: spacingTokens.sm },
  row: { alignItems: 'center', flexDirection: 'row', gap: spacingTokens.md, justifyContent: 'space-between' },
  separator: { height: spacingTokens.sm },
});
