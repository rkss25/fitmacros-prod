import { useMemo } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { VirtualizedLogList } from '@/components/lists';
import AdPlacement from '@/components/ads/AdPlacement';
import { NativeDailyProgressChart } from '@/components/charts/native/NativeDailyProgressChart';
import { Button, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { getTodayKey } from '@/lib/utils/date';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useDailyLogStore } from '@/stores/dailyLogStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTargetStore } from '@/stores/targetStore';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import { calculateDashboardScreenModel } from '@/features/dashboard/lib/dashboardViewModel';
import {
  NativeEmptyState,
  NativeErrorCard,
  NativeFoodEntryRow,
  NativeMetricGrid,
  NativeScreenHeader,
} from '@/features/native/components/NativeScreenComponents';

export default function DashboardNativeScreen() {
  const session = useAuthSession();
  const profileRecord = useProfileStore((state) => state.profile);
  const activeTarget = useTargetStore((state) => state.activeTarget);
  const todaySummary = useDailyLogStore((state) => state.todaySummary);
  const todayEntries = useDailyLogStore((state) => state.todayEntries || []);
  const todayError = useDailyLogStore((state) => String(state.todayError || ''));
  const loading = useDailyLogStore((state) => Boolean(state.todaySummaryLoading || state.todayEntriesLoading));
  const entryDeleting = useDailyLogStore((state) => Boolean(state.entryDeleting));
  const activeDeleteEntryId = useDailyLogStore((state) => String(state.activeDeleteEntryId || ''));
  const refreshTodayLog = useDailyLogStore((state) => state.refreshTodayLog);
  const removeDayEntry = useDailyLogStore((state) => state.removeDayEntry);
  const totals = todaySummary?.totals || { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  const model = useMemo(() => calculateDashboardScreenModel({
    profileRecord,
    todayTotals: totals,
    activeTarget,
    todayEntriesCount: todayEntries.length,
  }), [activeTarget, profileRecord, todayEntries.length, totals]);
  const uid = session.user?.uid || '';

  async function refresh() {
    if (uid) await refreshTodayLog(uid);
  }


  async function deleteEntry(entry: Record<string, unknown>) {
    if (!uid) return;
    const removed = await removeDayEntry(uid, entry, getTodayKey());
    if (removed) void triggerNativeHaptic('success');
  }

  const header = (
    <View style={styles.headerContent}>
      <NativeScreenHeader
        title="Today"
        subtitle={model.profileInfo?.preferredName ? `Keep going, ${String(model.profileInfo.preferredName)}.` : 'Your daily nutrition at a glance.'}
        action={<Button size="small" onPress={() => router.push('/quick-log' as never)}>Add food</Button>}
      />
      <NativeMetricGrid items={[
        { label: 'Logged', value: `${Math.round(Number(totals.kcal || 0))} kcal`, tone: 'accent' },
        { label: 'Remaining', value: `${Math.round(Number(model.remainingCalories || 0))} kcal` },
        { label: 'Entries', value: todayEntries.length },
      ]} />
      <NativeDailyProgressChart cards={model.macroCards} />
      <AdPlacement placementKey="dashboardMain" />
      <NativeErrorCard message={todayError} onRetry={() => void refresh()} />
      <Text variant="sectionTitle">Food log</Text>
    </View>
  );

  return (
    <VirtualizedLogList
      data={todayEntries}
      keyExtractor={(item: any, index) => String(item?.id || `${item?.templateName || 'entry'}-${index}`)}
      renderItem={({ item }: any) => (
        <NativeFoodEntryRow
          entry={item}
          deleting={entryDeleting && activeDeleteEntryId === String(item?.id || '')}
          onDelete={() => void deleteEntry(item)}
        />
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListHeaderComponent={header}
      ListEmptyComponent={!loading ? (
        <NativeEmptyState
          title="Nothing logged yet"
          message="Add your first food for today from Quick Log or a saved meal."
          action={<Button onPress={() => router.push('/quick-log' as never)}>Quick log</Button>}
        />
      ) : null}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: spacingTokens.page, paddingBottom: spacingTokens.xxl * 2 },
  headerContent: { gap: spacingTokens.lg, marginBottom: spacingTokens.md },
  separator: { height: spacingTokens.sm },
});
