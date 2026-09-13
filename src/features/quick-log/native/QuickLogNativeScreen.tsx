import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { VirtualizedLogList } from '@/components/lists';
import AdPlacement from '@/components/ads/AdPlacement';
import { Button, ComposerContent, ComposerShell, Input, Select, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { ENTRY_SOURCE_TYPES } from '@/domain/dailyLogs';
import { getTodayKey } from '@/lib/utils/date';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useDailyLogStore } from '@/stores/dailyLogStore';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import { NativeEmptyState, NativeErrorCard, NativeFoodEntryRow, NativeScreenHeader } from '@/features/native/components/NativeScreenComponents';
import { BarcodeScannerNativeComposer } from '@/features/assisted-entry/native/BarcodeScannerNativeComposer';
import { MealScannerNativeComposer } from '@/features/assisted-entry/native/MealScannerNativeComposer';
import type { NativeScannerResult } from '@/features/assisted-entry/native/scannerNativeProcessing';
import { buildMealFormFromScannerResult } from '@/features/assisted-entry/scannerResultMapping';
import firebaseDataService from '@/data/firebase/firebaseDataService.native';

const CATEGORY_OPTIONS = [
  { label: 'Breakfast', value: 'breakfast' }, { label: 'Lunch', value: 'lunch' },
  { label: 'Dinner', value: 'dinner' }, { label: 'Snack', value: 'snack' },
] as const;

type QuickLogForm = { name: string; category: string; servings: string; description: string; kcal: string; proteinG: string; carbsG: string; fatG: string; foodImage: Record<string, unknown> | null; pendingFoodImage: Record<string, unknown> | null };

const EMPTY_FORM: QuickLogForm = {
  name: '',
  category: 'snack',
  servings: '1',
  description: '',
  kcal: '',
  proteinG: '',
  carbsG: '',
  fatG: '',
  foodImage: null,
  pendingFoodImage: null,
};

export default function QuickLogNativeScreen() {
  const session = useAuthSession();
  const uid = session.user?.uid || '';
  const entries = useDailyLogStore((state) => state.todayEntries || []);
  const error = useDailyLogStore((state) => String(state.todayError || ''));
  const saving = useDailyLogStore((state) => Boolean(state.entryLogging));
  const deleting = useDailyLogStore((state) => Boolean(state.entryDeleting));
  const activeDeleteEntryId = useDailyLogStore((state) => String(state.activeDeleteEntryId || ''));
  const logCustomEntry = useDailyLogStore((state) => state.logCustomEntry);
  const removeDayEntry = useDailyLogStore((state) => state.removeDayEntry);
  const refreshTodayLog = useDailyLogStore((state) => state.refreshTodayLog);
  const [open, setOpen] = useState(false);
  const [barcodeOpen, setBarcodeOpen] = useState(false);
  const [mealScanOpen, setMealScanOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  function startManual() {
    setForm(EMPTY_FORM);
    setFormError('');
    setOpen(true);
  }

  function applyScannerResult(result: NativeScannerResult) {
    const next = buildMealFormFromScannerResult(result, 'quick_log');
    setForm({
      ...EMPTY_FORM,
      name: String(next.name || ''),
      category: String(next.category || 'snack'),
      servings: String('servings' in next ? next.servings || '1' : '1'),
      description: String(next.description || ''),
      kcal: String(next.kcal ?? ''),
      proteinG: String(next.proteinG ?? ''),
      carbsG: String(next.carbsG ?? ''),
      fatG: String(next.fatG ?? ''),
      foodImage: (next.foodImage as Record<string, unknown> | null) || null,
      pendingFoodImage: (next.pendingFoodImage as Record<string, unknown> | null) || null,
    });
    setFormError('');
    setBarcodeOpen(false);
    setMealScanOpen(false);
    setOpen(true);
  }

  async function submit() {
    if (!uid) return;
    if (!form.name.trim()) { setFormError('Enter a food name.'); return; }
    let persistedFoodImage: Record<string, unknown> | null = null;
    let uploadedFoodImageForThisSave = false;
    try {
      const resolved = await firebaseDataService.implementation?.foodImages.resolveFoodImageForSave({
        uid,
        foodImage: form.foodImage,
        pendingFoodImage: form.pendingFoodImage,
        uploadOptions: { purpose: 'meal_image', source: 'native_quick_log_scan' },
      }) as any;
      persistedFoodImage = resolved?.foodImage || null;
      uploadedFoodImageForThisSave = Boolean(resolved?.uploaded);
    } catch (caught) {
      setFormError(String((caught as Error | null)?.message || 'Unable to save this food photo.'));
      return;
    }

    const created = await logCustomEntry(uid, {
      templateName: form.name.trim(),
      name: form.name.trim(),
      category: form.category,
      description: form.description,
      servings: Number(form.servings || 1),
      kcal: Number(form.kcal || 0),
      proteinG: Number(form.proteinG || 0),
      carbsG: Number(form.carbsG || 0),
      fatG: Number(form.fatG || 0),
      foodImage: persistedFoodImage,
      source: ENTRY_SOURCE_TYPES.QUICK_LOG,
    }, getTodayKey());
    if (!created) {
      if (uploadedFoodImageForThisSave && persistedFoodImage) {
        void firebaseDataService.implementation?.foodImages.deleteFoodImage(persistedFoodImage);
      }
      setFormError('Unable to log this food. Check the values and try again.');
      return;
    }
    void triggerNativeHaptic('success');
    setForm(EMPTY_FORM); setFormError(''); setOpen(false);
  }

  async function deleteEntry(entry: Record<string, unknown>) {
    if (!uid) return;
    const removed = await removeDayEntry(uid, entry, getTodayKey());
    if (removed) void triggerNativeHaptic('success');
  }

  const scannerActions = (
    <View style={styles.scannerActions}>
      <Button size="small" variant="secondary" onPress={() => setBarcodeOpen(true)}>Barcode Scan</Button>
      <Button size="small" variant="secondary" onPress={() => setMealScanOpen(true)}>Meal Scan</Button>
    </View>
  );

  return (
    <>
      <VirtualizedLogList
        data={entries}
        keyExtractor={(item: any, index) => String(item?.id || `${item?.templateName || 'entry'}-${index}`)}
        renderItem={({ item }: any) => <NativeFoodEntryRow entry={item} deleting={deleting && activeDeleteEntryId === String(item?.id || '')} onDelete={() => void deleteEntry(item)} />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={<View style={styles.header}>
          <NativeScreenHeader title="Quick Log" subtitle="Fast native entry for calories and macros." action={<Button onPress={startManual}>Add</Button>} />
          <AdPlacement placementKey="quickLogAfterSticky" />
          {scannerActions}
          <NativeErrorCard message={error} onRetry={() => void refreshTodayLog(uid)} />
          <Text variant="sectionTitle">Today</Text>
        </View>}
        ListEmptyComponent={<NativeEmptyState title="Ready when you are" message="Log a food manually, scan a barcode, or estimate a meal photo." action={<Button onPress={startManual}>Add food</Button>} />}
        contentContainerStyle={styles.content}
      />

      <ComposerShell open={open} title="Quick add" onClose={() => setOpen(false)}>
        <ComposerContent>
          <Input label="Food name" keyboardIntent="name" value={form.name} onChangeText={(value) => setForm((current) => ({ ...current, name: value }))} />
          <Select label="Meal" value={form.category} options={CATEGORY_OPTIONS} onValueChange={(value) => setForm((current) => ({ ...current, category: value }))} />
          <Input label="Description" value={form.description} onChangeText={(value) => setForm((current) => ({ ...current, description: value }))} multiline />
          <Input label="Servings" keyboardIntent="decimal" value={form.servings} onChangeText={(value) => setForm((current) => ({ ...current, servings: value }))} />
          <Input label="Calories" keyboardIntent="decimal" value={form.kcal} onChangeText={(value) => setForm((current) => ({ ...current, kcal: value }))} />
          <Input label="Protein (g)" keyboardIntent="decimal" value={form.proteinG} onChangeText={(value) => setForm((current) => ({ ...current, proteinG: value }))} />
          <Input label="Carbs (g)" keyboardIntent="decimal" value={form.carbsG} onChangeText={(value) => setForm((current) => ({ ...current, carbsG: value }))} />
          <Input label="Fat (g)" keyboardIntent="decimal" value={form.fatG} onChangeText={(value) => setForm((current) => ({ ...current, fatG: value }))} />
          {formError ? <Text tone="danger" accessibilityRole="alert">{formError}</Text> : null}
          <Button fullWidth disabled={saving} onPress={() => void submit()}>{saving ? 'Logging…' : 'Log food'}</Button>
        </ComposerContent>
      </ComposerShell>

      <BarcodeScannerNativeComposer open={barcodeOpen} onClose={() => setBarcodeOpen(false)} onResult={applyScannerResult} />
      <MealScannerNativeComposer open={mealScanOpen} onClose={() => setMealScanOpen(false)} onResult={applyScannerResult} />
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacingTokens.page, paddingBottom: spacingTokens.xxl * 2 },
  header: { gap: spacingTokens.lg, marginBottom: spacingTokens.md },
  scannerActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacingTokens.sm },
  separator: { height: spacingTokens.sm },
});
