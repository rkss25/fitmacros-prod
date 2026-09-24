import { useEffect, useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { VirtualizedHistoryList } from '@/components/lists';
import AdPlacement from '@/components/ads/AdPlacement';
import { Button, ComposerContent, ComposerShell, Input, Text } from '@/components/primitives';
import { mobileLayoutTokens, spacingTokens } from '@/design/tokens';
import { useFitmacrosTheme } from '@/design/ThemeProvider';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useDailyLogStore } from '@/stores/dailyLogStore';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import { formatDayLabel, formatMacroSummary } from '@/features/native/lib/nativeFeatureUtils';
import {
  ContextualActionButton,
  MetricStrip,
  NativeEmptyState,
  NativeErrorCard,
  NativeFoodEntryRow,
  SectionHeader,
  SegmentedControl,
} from '@/features/native/components/NativeScreenComponents';

type HistoryRange = '7' | '30' | '90';
type HistorySection = { dayId: string; summary: Record<string, any>; data: Record<string, any>[] };

const RANGE_OPTIONS: readonly { label: string; value: HistoryRange }[] = [
  { label: '7 days', value: '7' },
  { label: '30 days', value: '30' },
  { label: '90 days', value: '90' },
];

export default function HistoryNativeScreen() {
  const session = useAuthSession();
  const theme = useFitmacrosTheme();
  const uid = session.user?.uid || '';
  const historyDays = useDailyLogStore((state) => state.historyDays || []);
  const historyEntriesByDay = useDailyLogStore((state) => state.historyEntriesByDay || {});
  const historyLoading = useDailyLogStore((state) => Boolean(state.historyLoading));
  const historyError = useDailyLogStore((state) => String(state.historyError || ''));
  const activeDeleteEntryId = useDailyLogStore((state) => String(state.activeDeleteEntryId || ''));
  const entryDeleting = useDailyLogStore((state) => Boolean(state.entryDeleting));
  const entryLogging = useDailyLogStore((state) => Boolean(state.entryLogging));
  const loadHistoryDays = useDailyLogStore((state) => state.loadHistoryDays);
  const loadHistoryEntries = useDailyLogStore((state) => state.loadHistoryEntries);
  const removeDayEntry = useDailyLogStore((state) => state.removeDayEntry);
  const saveDayAdjustment = useDailyLogStore((state) => state.saveDayAdjustment);
  const [selectedRange, setSelectedRange] = useState<HistoryRange>('30');
  const [adjustmentDay, setAdjustmentDay] = useState<Record<string, any> | null>(null);
  const [adjustment, setAdjustment] = useState({ kcal: '', proteinG: '', carbsG: '', fatG: '' });

  const rangeDays = Number(selectedRange);

  useEffect(() => {
    if (uid) void loadHistoryDays(uid, rangeDays);
  }, [loadHistoryDays, rangeDays, uid]);

  useEffect(() => {
    if (!uid || !historyDays.length) return;
    const missing = historyDays.filter((day: any) => !Object.prototype.hasOwnProperty.call(historyEntriesByDay, day.dayId));
    missing.slice(0, rangeDays).forEach((day: any) => void loadHistoryEntries(uid, day.dayId, { prefetch: true }));
  }, [historyDays, historyEntriesByDay, loadHistoryEntries, rangeDays, uid]);

  const sections = useMemo<HistorySection[]>(() => historyDays.map((summary: any) => ({
    dayId: String(summary.dayId || summary.id || ''),
    summary,
    data: (historyEntriesByDay[String(summary.dayId || summary.id || '')] || []) as Record<string, any>[],
  })), [historyDays, historyEntriesByDay]);

  const rangeSummary = useMemo(() => {
    const logged = historyDays.length;
    const totalCalories = historyDays.reduce((sum: number, day: any) => sum + Number(day?.totals?.kcal || 0), 0);
    const totalProtein = historyDays.reduce((sum: number, day: any) => sum + Number(day?.totals?.proteinG || 0), 0);
    const totalEntries = historyDays.reduce((sum: number, day: any) => sum + Number(day?.entryCount || 0), 0);
    return {
      logged,
      averageCalories: logged ? Math.round(totalCalories / logged) : 0,
      averageProtein: logged ? Math.round(totalProtein / logged) : 0,
      totalEntries,
    };
  }, [historyDays]);

  async function refresh() {
    if (uid) await loadHistoryDays(uid, rangeDays, { force: true });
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

  const header = (
    <View style={styles.header}>
      <SegmentedControl value={selectedRange} options={RANGE_OPTIONS} onValueChange={setSelectedRange} accessibilityLabel="History range" />
      <MetricStrip items={[
        { label: 'Logged days', value: rangeSummary.logged },
        { label: 'Daily avg.', value: `${rangeSummary.averageCalories} kcal` },
        { label: 'Protein avg.', value: `${rangeSummary.averageProtein}g` },
        { label: 'Entries', value: rangeSummary.totalEntries },
      ]} />
      <NativeErrorCard message={historyError} onRetry={() => void refresh()} />
      <AdPlacement placementKey="historyMain" />
    </View>
  );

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
          <View style={[styles.sectionHeader, { backgroundColor: theme.semantic.canvas }]}> 
            <SectionHeader
              title={formatDayLabel(section.dayId)}
              detail={`${formatMacroSummary(section.summary?.totals)} · ${Number(section.summary?.entryCount || section.data.length)} entries`}
              action={(
                <ContextualActionButton
                  label={`Actions for ${formatDayLabel(section.dayId)}`}
                  actions={[{ label: 'Adjust daily totals', onPress: () => openAdjustment(section.summary) }]}
                />
              )}
            />
          </View>
        )}
        SectionSeparatorComponent={() => <View style={styles.sectionSeparator} />}
        ListHeaderComponent={header}
        ListEmptyComponent={!historyLoading ? <NativeEmptyState title="No history yet" message="Logged days in this range will appear here." /> : null}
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
  content: { paddingHorizontal: mobileLayoutTokens.pageGutter, paddingTop: spacingTokens.lg, paddingBottom: spacingTokens.xxl * 2 },
  header: { gap: spacingTokens.lg, marginBottom: spacingTokens.lg },
  sectionHeader: { paddingTop: spacingTokens.md, paddingBottom: spacingTokens.xs },
  sectionSeparator: { height: spacingTokens.xl },
});
