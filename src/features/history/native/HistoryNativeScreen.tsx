import { useEffect, useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { VirtualizedHistoryList } from '@/components/lists';
import AdPlacement from '@/components/ads/AdPlacement';
import { Button, ComposerContent, ComposerShell, Input, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useDailyLogStore } from '@/stores/dailyLogStore';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import { formatDayLabel, formatMacroSummary } from '@/features/native/lib/nativeFeatureUtils';
import { NativeEmptyState, NativeErrorCard, NativeFoodEntryRow, NativeScreenHeader } from '@/features/native/components/NativeScreenComponents';

type HistorySection = {
  dayId: string;
  summary: Record<string, any>;
  data: Record<string, any>[];
};

export default function HistoryNativeScreen() {
  const session = useAuthSession();
  const theme = useFitmacrosTheme();
  const uid = session.user?.uid || '';
  const historyDays = useDailyLogStore((state) => state.historyDays || []);
  const historyEntriesByDay = useDailyLogStore((state) => state.historyEntriesByDay || {});
  const historyLoading = useDailyLogStore((state) => Boolean(state.historyLoading));
  const historyLoadingMore = useDailyLogStore((state) => Boolean(state.historyLoadingMore));
  const historyHasMore = useDailyLogStore((state) => Boolean(state.historyHasMore));
  const historyError = useDailyLogStore((state) => String(state.historyError || ''));
  const activeDeleteEntryId = useDailyLogStore((state) => String(state.activeDeleteEntryId || ''));
  const entryDeleting = useDailyLogStore((state) => Boolean(state.entryDeleting));
  const entryLogging = useDailyLogStore((state) => Boolean(state.entryLogging));
  const loadHistoryDays = useDailyLogStore((state) => state.loadHistoryDays);
  const loadMoreHistoryDays = useDailyLogStore((state) => state.loadMoreHistoryDays);
  const loadHistoryEntries = useDailyLogStore((state) => state.loadHistoryEntries);
  const removeDayEntry = useDailyLogStore((state) => state.removeDayEntry);
  const saveDayAdjustment = useDailyLogStore((state) => state.saveDayAdjustment);
  const [adjustmentDay, setAdjustmentDay] = useState<Record<string, any> | null>(null);
  const [adjustment, setAdjustment] = useState({ kcal: '', proteinG: '', carbsG: '', fatG: '' });

  useEffect(() => {
    if (uid) void loadHistoryDays(uid, 14);
  }, [loadHistoryDays, uid]);

  useEffect(() => {
    if (!uid || !historyDays.length) return;
    const missing = historyDays.filter((day: any) => !Object.prototype.hasOwnProperty.call(historyEntriesByDay, day.dayId));
    missing.slice(0, 14).forEach((day: any) => void loadHistoryEntries(uid, day.dayId, { prefetch: true }));
  }, [historyDays, historyEntriesByDay, loadHistoryEntries, uid]);

  const sections = useMemo<HistorySection[]>(() => historyDays.map((summary: any) => ({
    dayId: String(summary.dayId || summary.id || ''),
    summary,
    data: (historyEntriesByDay[String(summary.dayId || summary.id || '')] || []) as Record<string, any>[],
  })), [historyDays, historyEntriesByDay]);

  async function refresh() {
    if (uid) await loadHistoryDays(uid, 14, { force: true });
  }

  function openAdjustment(summary: Record<string, any>) {
    const totals = summary?.totals || {};
    setAdjustmentDay(summary);
    setAdjustment({
      kcal: String(Math.round(Number(totals.kcal || 0))),
      proteinG: String(Math.round(Number(totals.proteinG || 0))),
      carbsG: String(Math.round(Number(totals.carbsG || 0))),
      fatG: String(Math.round(Number(totals.fatG || 0))),
    });
  }

  async function saveAdjustment() {
    if (!uid || !adjustmentDay?.dayId) return;
    const saved = await saveDayAdjustment(uid, {
      kcal: Number(adjustment.kcal || 0),
      proteinG: Number(adjustment.proteinG || 0),
      carbsG: Number(adjustment.carbsG || 0),
      fatG: Number(adjustment.fatG || 0),
    }, String(adjustmentDay.dayId));
    if (saved !== null) {
      void triggerNativeHaptic('success');
      setAdjustmentDay(null);
    }
  }


  async function deleteEntry(entry: Record<string, unknown>, dayId: string) {
    if (!uid) return;
    const removed = await removeDayEntry(uid, entry, dayId);
    if (removed) void triggerNativeHaptic('success');
  }

  return (
    <>
      <VirtualizedHistoryList<Record<string, any>, HistorySection>
        sections={sections}
        keyExtractor={(item, index) => String(item?.id || `${item?.templateName || 'entry'}-${index}`)}
        renderItem={({ item, section }) => (
          <NativeFoodEntryRow
            entry={item}
            deleting={entryDeleting && activeDeleteEntryId === String(item.id || '')}
            onDelete={() => void deleteEntry(item, section.dayId)}
          />
        )}
        renderSectionHeader={({ section }) => (
          <View style={[styles.sectionHeader, { backgroundColor: theme.colors.systemBackground }]}>
            <View style={styles.sectionHeaderCopy}>
              <Text variant="sectionTitle">{formatDayLabel(section.dayId)}</Text>
              <Text variant="caption" tone="secondary">{formatMacroSummary(section.summary?.totals)} · {Number(section.summary?.entryCount || section.data.length)} entries</Text>
            </View>
            <Button size="small" variant="secondary" onPress={() => openAdjustment(section.summary)}>Adjust</Button>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        SectionSeparatorComponent={() => <View style={styles.sectionSeparator} />}
        ListHeaderComponent={<View style={styles.header}><NativeScreenHeader title="History" subtitle="Your logged days, grouped in one native list." /><AdPlacement placementKey="historyMain" /><NativeErrorCard message={historyError} onRetry={() => void refresh()} /></View>}
        ListEmptyComponent={!historyLoading ? <NativeEmptyState title="No history yet" message="Logged days will appear here." /> : null}
        ListFooterComponent={historyHasMore ? <Button disabled={historyLoadingMore} onPress={() => void loadMoreHistoryDays(uid)}>{historyLoadingMore ? 'Loading…' : 'Load more'}</Button> : null}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={historyLoading} onRefresh={() => void refresh()} />}
      />

      <ComposerShell open={Boolean(adjustmentDay)} title={adjustmentDay ? `Adjust ${formatDayLabel(adjustmentDay.dayId)}` : 'Adjust day'} onClose={() => setAdjustmentDay(null)}>
        <ComposerContent>
          <Text tone="secondary">Set the final totals for this day. fitmacros records the difference as an adjustment rather than rewriting food entries.</Text>
          <Input label="Calories" keyboardIntent="integer" value={adjustment.kcal} onChangeText={(value) => setAdjustment((current) => ({ ...current, kcal: value }))} />
          <Input label="Protein (g)" keyboardIntent="integer" value={adjustment.proteinG} onChangeText={(value) => setAdjustment((current) => ({ ...current, proteinG: value }))} />
          <Input label="Carbs (g)" keyboardIntent="integer" value={adjustment.carbsG} onChangeText={(value) => setAdjustment((current) => ({ ...current, carbsG: value }))} />
          <Input label="Fat (g)" keyboardIntent="integer" value={adjustment.fatG} onChangeText={(value) => setAdjustment((current) => ({ ...current, fatG: value }))} />
          <Button fullWidth disabled={entryLogging} onPress={() => void saveAdjustment()}>{entryLogging ? 'Saving…' : 'Save adjustment'}</Button>
        </ComposerContent>
      </ComposerShell>
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacingTokens.page, paddingBottom: spacingTokens.xxl * 2 },
  header: { gap: spacingTokens.lg, marginBottom: spacingTokens.lg },
  sectionHeader: { alignItems: 'center', flexDirection: 'row', gap: spacingTokens.md, justifyContent: 'space-between', paddingVertical: spacingTokens.sm },
  sectionHeaderCopy: { flex: 1, gap: spacingTokens.xs },
  separator: { height: spacingTokens.sm },
  sectionSeparator: { height: spacingTokens.lg },
});
