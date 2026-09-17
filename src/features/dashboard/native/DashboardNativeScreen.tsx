import { useMemo } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { VirtualizedLogList } from '@/components/lists';
import AdPlacement from '@/components/ads/AdPlacement';
import { Button, Text } from '@/components/primitives';
import { mobileLayoutTokens, spacingTokens } from '@/design/tokens';
import { getTodayKey } from '@/lib/utils/date';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useDailyLogStore } from '@/stores/dailyLogStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTargetStore } from '@/stores/targetStore';
import { useTemplateStore } from '@/stores/templateStore';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import {
  buildDashboardMealCategoryGroups,
  calculateDashboardScreenModel,
} from '@/features/dashboard/lib/dashboardViewModel';
import { buildTodayGuidanceModel } from '@/features/dashboard/lib/todayGuidance';
import { formatMacroSummary } from '@/features/native/lib/nativeFeatureUtils';
import {
  MacroSummary,
  NativeErrorCard,
  NativeFoodEntryRow,
  SectionHeader,
} from '@/features/native/components/NativeScreenComponents';

type TodayListRow =
  | { key: string; type: 'mealHeader'; group: Record<string, any> }
  | { key: string; type: 'entry'; entry: Record<string, any> }
  | { key: string; type: 'empty'; group: Record<string, any> };

function formatTodayLabel() {
  try {
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    }).format(new Date());
  } catch {
    return 'Today';
  }
}

export default function DashboardNativeScreen() {
  const session = useAuthSession();
  const profileRecord = useProfileStore((state) => state.profile);
  const activeTarget = useTargetStore((state) => state.activeTarget);
  const templates = useTemplateStore((state) => state.templates || []);
  const todaySummary = useDailyLogStore((state) => state.todaySummary);
  const todayEntries = useDailyLogStore((state) => state.todayEntries || []);
  const coachingHistoryDays = useDailyLogStore((state) => state.coachingHistoryDays || state.historyDays || []);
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
  const todayKey = getTodayKey();

  const guidance = useMemo(() => buildTodayGuidanceModel({
    totals,
    activeTarget,
    todayEntriesCount: todayEntries.length,
    templates,
    historyDays: coachingHistoryDays,
    todayDayId: todayKey,
  }), [activeTarget, coachingHistoryDays, templates, todayEntries.length, todayKey, totals]);

  const mealGroups = useMemo(
    () => buildDashboardMealCategoryGroups(todayEntries),
    [todayEntries],
  );

  const rows = useMemo<TodayListRow[]>(() => mealGroups.flatMap((group: Record<string, any>) => {
    const header: TodayListRow = { key: `header-${group.key}`, type: 'mealHeader', group };
    if (!group.entries.length) {
      return [header, { key: `empty-${group.key}`, type: 'empty' as const, group }];
    }
    return [
      header,
      ...group.entries.map((entry: Record<string, any>, index: number) => ({
        key: String(entry.id || `${group.key}-${entry.templateName || entry.name || 'entry'}-${index}`),
        type: 'entry' as const,
        entry,
      })),
    ];
  }), [mealGroups]);

  const primaryGuidance = guidance.guidanceCards?.[0] || null;
  const preferredName = String(model.profileInfo?.preferredName || model.profileInfo?.displayName || '').trim();

  async function refresh() {
    if (uid) await refreshTodayLog(uid);
  }

  async function deleteEntry(entry: Record<string, unknown>) {
    if (!uid) return;
    const removed = await removeDayEntry(uid, entry, todayKey);
    if (removed) void triggerNativeHaptic('success');
  }

  const header = (
    <View style={styles.headerContent}>
      <View style={styles.dateRow}>
        <View style={styles.dateCopy}>
          <Text variant="rowDetail" tone="secondary">{formatTodayLabel()}</Text>
          {preferredName ? <Text variant="rowDetail" tone="muted">Good to see you, {preferredName}.</Text> : null}
        </View>
        <Button size="small" onPress={() => router.push('/quick-log' as never)}>Add food</Button>
      </View>

      <MacroSummary totals={totals} target={model.target} remainingCalories={model.remainingCalories} />

      {primaryGuidance ? (
        <View style={styles.guidance}>
          <Text variant="sectionHeading">Guidance</Text>
          <Text variant="rowTitle">{String(primaryGuidance.title || 'Your next best step')}</Text>
          {primaryGuidance.description ? (
            <Text variant="rowDetail" tone="secondary">{String(primaryGuidance.description)}</Text>
          ) : null}
        </View>
      ) : null}

      <NativeErrorCard message={todayError} onRetry={() => void refresh()} />
      <Text variant="sectionHeading">Food log</Text>
    </View>
  );

  return (
    <VirtualizedLogList
      data={rows}
      keyExtractor={(item: TodayListRow) => item.key}
      renderItem={({ item }: { item: TodayListRow }) => {
        if (item.type === 'mealHeader') {
          const entryCount = Number(item.group.itemCount || 0);
          return (
            <View style={styles.mealHeader}>
              <SectionHeader
                title={String(item.group.label || 'Meal')}
                detail={entryCount > 0 ? formatMacroSummary(item.group.totals) : 'No entries yet'}
                action={(
                  <Button
                    accessibilityLabel={`Add ${String(item.group.label || 'meal').toLowerCase()} food`}
                    size="small"
                    variant="plain"
                    onPress={() => router.push('/quick-log' as never)}
                  >
                    +
                  </Button>
                )}
              />
            </View>
          );
        }

        if (item.type === 'empty') {
          return (
            <View style={styles.emptyMealRow}>
              <Text variant="rowDetail" tone="muted">Nothing logged for {String(item.group.label || 'this meal').toLowerCase()}.</Text>
            </View>
          );
        }

        return (
          <NativeFoodEntryRow
            entry={item.entry}
            deleting={entryDeleting && activeDeleteEntryId === String(item.entry?.id || '')}
            onDelete={() => void deleteEntry(item.entry)}
          />
        );
      }}
      ListHeaderComponent={header}
      ListFooterComponent={<View style={styles.footer}><AdPlacement placementKey="dashboardMain" /></View>}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: mobileLayoutTokens.pageGutter,
    paddingTop: spacingTokens.lg,
    paddingBottom: spacingTokens.xxl * 2,
  },
  headerContent: { gap: spacingTokens.lg, marginBottom: spacingTokens.md },
  dateRow: { alignItems: 'center', flexDirection: 'row', gap: spacingTokens.md, justifyContent: 'space-between' },
  dateCopy: { flex: 1, gap: 2 },
  guidance: { gap: spacingTokens.xs, paddingHorizontal: spacingTokens.xs },
  mealHeader: { marginTop: spacingTokens.lg, marginBottom: spacingTokens.xs },
  emptyMealRow: { paddingHorizontal: spacingTokens.md, paddingVertical: spacingTokens.md },
  footer: { marginTop: spacingTokens.xl },
});
