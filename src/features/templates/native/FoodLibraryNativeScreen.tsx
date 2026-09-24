import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { VirtualizedScreenList } from '@/components/lists';
import AdPlacement from '@/components/ads/AdPlacement';
import { Button, ComposerContent, ComposerShell, DateTimeField, Input, Select, Text } from '@/components/primitives';
import { mobileLayoutTokens, spacingTokens } from '@/design/tokens';
import { ENTRY_SOURCE_TYPES } from '@/domain/dailyLogs';
import { AUTO_LOG_TIMING_MODES } from '@/domain/templates';
import { getTodayKey } from '@/lib/utils/date';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useDailyLogStore } from '@/stores/dailyLogStore';
import { useTemplateStore } from '@/stores/templateStore';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import { formatMacroSummary } from '@/features/native/lib/nativeFeatureUtils';
import {
  ContextualActionButton,
  ListRow,
  NativeEmptyState,
  NativeErrorCard,
  StatusBadge,
} from '@/features/native/components/NativeScreenComponents';
import { BarcodeScannerNativeComposer } from '@/features/assisted-entry/native/BarcodeScannerNativeComposer';
import { MealScannerNativeComposer } from '@/features/assisted-entry/native/MealScannerNativeComposer';
import type { NativeScannerResult } from '@/features/assisted-entry/native/scannerNativeProcessing';
import { buildMealFormFromScannerResult } from '@/features/assisted-entry/scannerResultMapping';
import firebaseDataService from '@/data/firebase/firebaseDataService.native';

const CATEGORY_OPTIONS = [
  { label: 'Breakfast', value: 'breakfast' }, { label: 'Lunch', value: 'lunch' },
  { label: 'Dinner', value: 'dinner' }, { label: 'Snack', value: 'snack' },
] as const;
const AUTO_LOG_OPTIONS = [
  { label: 'Off', value: 'off' },
  { label: 'Use meal default time', value: AUTO_LOG_TIMING_MODES.CATEGORY_DEFAULT },
  { label: 'Custom time', value: AUTO_LOG_TIMING_MODES.CUSTOM_TIME },
] as const;

type MealForm = {
  name: string;
  category: string;
  description: string;
  defaultServings: string;
  kcal: string;
  proteinG: string;
  carbsG: string;
  fatG: string;
  autoLogMode: string;
  scheduledMinuteOfDay: string;
  foodImage: Record<string, unknown> | null;
  pendingFoodImage: Record<string, unknown> | null;
};

const EMPTY_FORM: MealForm = { name: '', category: 'snack', description: '', defaultServings: '1', kcal: '', proteinG: '', carbsG: '', fatG: '', autoLogMode: 'off', scheduledMinuteOfDay: '720', foodImage: null, pendingFoodImage: null };

export default function FoodLibraryNativeScreen() {
  const session = useAuthSession();
  const uid = session.user?.uid || '';
  const templates = useTemplateStore((state) => state.templates || []);
  const loading = useTemplateStore((state) => Boolean(state.templatesLoading));
  const saving = useTemplateStore((state) => Boolean(state.templateSaving));
  const deleting = useTemplateStore((state) => Boolean(state.templateDeleting));
  const templateError = useTemplateStore((state) => String(state.templateError || ''));
  const loadTemplates = useTemplateStore((state) => state.loadTemplates);
  const addTemplate = useTemplateStore((state) => state.addTemplate);
  const updateTemplate = useTemplateStore((state) => state.updateTemplate);
  const removeTemplate = useTemplateStore((state) => state.removeTemplate);
  const logFromTemplate = useDailyLogStore((state) => state.logFromTemplate);
  const entryLogging = useDailyLogStore((state) => Boolean(state.entryLogging));
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Record<string, any> | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [barcodeOpen, setBarcodeOpen] = useState(false);
  const [mealScanOpen, setMealScanOpen] = useState(false);

  useEffect(() => {
    if (uid) void loadTemplates(uid, { quiet: true });
  }, [loadTemplates, uid]);

  function startCreate() { setEditing(null); setForm(EMPTY_FORM); setFormError(''); setOpen(true); }
  function startEdit(template: Record<string, any>) {
    setEditing(template);
    setForm({
      name: String(template.name || ''), category: String(template.category || 'snack'), description: String(template.description || ''),
      defaultServings: String(template.defaultServings || 1), kcal: String(template.kcal || ''), proteinG: String(template.proteinG || ''),
      carbsG: String(template.carbsG || ''), fatG: String(template.fatG || ''),
      autoLogMode: template?.recurringLog?.enabled
        ? String(template?.recurringLog?.timingMode || AUTO_LOG_TIMING_MODES.CATEGORY_DEFAULT)
        : 'off',
      scheduledMinuteOfDay: String(template?.recurringLog?.scheduledMinuteOfDay ?? 720),
      foodImage: (template.foodImage as Record<string, unknown> | null) || null,
      pendingFoodImage: null,
    });
    setFormError(''); setOpen(true);
  }

  function applyScannerResult(result: NativeScannerResult) {
    const next = buildMealFormFromScannerResult(result, 'template');
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      name: String(next.name || ''),
      category: String(next.category || 'snack'),
      description: String(next.description || ''),
      defaultServings: String('defaultServings' in next ? next.defaultServings || '1' : '1'),
      kcal: String(next.kcal ?? ''),
      proteinG: String(next.proteinG ?? ''),
      carbsG: String(next.carbsG ?? ''),
      fatG: String(next.fatG ?? ''),
      foodImage: (next.foodImage as Record<string, unknown> | null) || null,
      pendingFoodImage: (next.pendingFoodImage as Record<string, unknown> | null) || null,
    });
    setFormError(''); setBarcodeOpen(false); setMealScanOpen(false); setOpen(true);
  }

  function payload(foodImage: Record<string, unknown> | null = form.foodImage) {
    const enabled = form.autoLogMode !== 'off';
    const timingMode = form.autoLogMode === AUTO_LOG_TIMING_MODES.CUSTOM_TIME ? AUTO_LOG_TIMING_MODES.CUSTOM_TIME : AUTO_LOG_TIMING_MODES.CATEGORY_DEFAULT;
    return {
      name: form.name,
      category: form.category,
      description: form.description,
      defaultServings: Number(form.defaultServings || 1),
      kcal: Number(form.kcal || 0),
      proteinG: Number(form.proteinG || 0),
      carbsG: Number(form.carbsG || 0),
      fatG: Number(form.fatG || 0),
      foodImage,
      recurringLog: {
        enabled,
        isInfinite: true,
        startDate: getTodayKey(),
        endDate: '',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        timingMode,
        scheduledMinuteOfDay: timingMode === AUTO_LOG_TIMING_MODES.CUSTOM_TIME ? Number(form.scheduledMinuteOfDay || 720) : null,
      },
    };
  }

  async function save() {
    if (!uid) return;
    if (!form.name.trim()) { setFormError('Enter a meal name.'); return; }
    let persistedFoodImage: Record<string, unknown> | null = null;
    let uploadedFoodImageForThisSave = false;
    try {
      const resolved = await firebaseDataService.implementation?.foodImages.resolveFoodImageForSave({
        uid,
        foodImage: form.foodImage,
        pendingFoodImage: form.pendingFoodImage,
        uploadOptions: { purpose: 'meal_image', source: 'native_meal_scan' },
      }) as any;
      persistedFoodImage = resolved?.foodImage || null;
      uploadedFoodImageForThisSave = Boolean(resolved?.uploaded);
    } catch (caught) {
      setFormError(String((caught as Error | null)?.message || 'Unable to save this meal photo.'));
      return;
    }
    const result = editing?.id ? await updateTemplate(uid, String(editing.id), payload(persistedFoodImage)) : await addTemplate(uid, payload(persistedFoodImage));
    if (!result) {
      if (uploadedFoodImageForThisSave && persistedFoodImage) void firebaseDataService.implementation?.foodImages.deleteFoodImage(persistedFoodImage);
      setFormError(templateError || 'Unable to save this meal.');
      return;
    }
    void triggerNativeHaptic('success');
    setOpen(false); setEditing(null); setForm(EMPTY_FORM); setFormError('');
  }

  async function logTemplate(template: Record<string, any>) {
    if (!uid) return;
    const created = await logFromTemplate(uid, template, Number(template.defaultServings || 1), undefined, { source: ENTRY_SOURCE_TYPES.MANUAL });
    if (created) void triggerNativeHaptic('success');
  }

  async function deleteTemplate(templateId: string) {
    if (!uid || !templateId) return;
    const removed = await removeTemplate(uid, templateId);
    if (removed) void triggerNativeHaptic('success');
  }

  function confirmDelete(template: Record<string, any>) {
    const name = String(template.name || 'this meal');
    Alert.alert('Delete saved meal?', `${name} will be removed from your library. Existing logged entries will stay in your history.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void deleteTemplate(String(template.id || '')) },
    ]);
  }

  return (
    <>
      <VirtualizedScreenList
        data={templates}
        performanceProfile="feed"
        keyExtractor={(item: any, index) => String(item?.id || `${item?.name || 'template'}-${index}`)}
        renderItem={({ item }: any) => {
          const name = String(item.name || 'Saved meal');
          const autoLogEnabled = Boolean(item?.recurringLog?.enabled);
          return (
            <ListRow
              title={name}
              subtitle={`${String(item.category || 'meal')} · ${formatMacroSummary(item)}`}
              onPress={() => startEdit(item)}
              trailing={(
                <View style={styles.rowActions}>
                  {autoLogEnabled ? <StatusBadge label="Auto-log" active /> : null}
                  <Button accessibilityLabel={`Log ${name}`} size="small" disabled={entryLogging} onPress={() => void logTemplate(item)}>+</Button>
                  <ContextualActionButton
                    label={`Actions for ${name}`}
                    actions={[
                      { label: 'Edit', onPress: () => startEdit(item) },
                      { label: 'Delete', destructive: true, disabled: deleting, onPress: () => confirmDelete(item) },
                    ]}
                  />
                </View>
              )}
            />
          );
        }}
        ListHeaderComponent={(
          <View style={styles.header}>
            <View style={styles.primaryActions}>
              <Button onPress={startCreate}>New meal</Button>
              <Button size="small" variant="secondary" onPress={() => setBarcodeOpen(true)}>Barcode Scan</Button>
              <Button size="small" variant="secondary" onPress={() => setMealScanOpen(true)}>Meal Scan</Button>
            </View>
            <NativeErrorCard message={templateError} onRetry={() => void loadTemplates(uid, { force: true })} />
          </View>
        )}
        ListFooterComponent={<View style={styles.footer}><AdPlacement placementKey="templatesMain" /></View>}
        ListEmptyComponent={!loading ? <NativeEmptyState title="No saved meals" message="Create a reusable meal and log it with one tap." action={<Button onPress={startCreate}>Create meal</Button>} /> : null}
        contentContainerStyle={styles.content}
      />

      <ComposerShell open={open} title={editing ? 'Edit meal' : 'New meal'} onClose={() => setOpen(false)}>
        <ComposerContent>
          <Input label="Meal name" keyboardIntent="name" value={form.name} onChangeText={(value) => setForm((current) => ({ ...current, name: value }))} />
          <Select label="Category" value={form.category} options={CATEGORY_OPTIONS} onValueChange={(value) => setForm((current) => ({ ...current, category: value }))} />
          <Input label="Description" value={form.description} onChangeText={(value) => setForm((current) => ({ ...current, description: value }))} multiline />
          <Input label="Servings" keyboardIntent="decimal" value={form.defaultServings} onChangeText={(value) => setForm((current) => ({ ...current, defaultServings: value }))} />
          <Input label="Calories" keyboardIntent="decimal" value={form.kcal} onChangeText={(value) => setForm((current) => ({ ...current, kcal: value }))} />
          <Input label="Protein (g)" keyboardIntent="decimal" value={form.proteinG} onChangeText={(value) => setForm((current) => ({ ...current, proteinG: value }))} />
          <Input label="Carbs (g)" keyboardIntent="decimal" value={form.carbsG} onChangeText={(value) => setForm((current) => ({ ...current, carbsG: value }))} />
          <Input label="Fat (g)" keyboardIntent="decimal" value={form.fatG} onChangeText={(value) => setForm((current) => ({ ...current, fatG: value }))} />
          <Select label="Auto-log" value={form.autoLogMode} options={AUTO_LOG_OPTIONS} onValueChange={(value) => setForm((current) => ({ ...current, autoLogMode: value }))} helperText="Choose when fitmacros should automatically log this meal with Premium." />
          {form.autoLogMode === AUTO_LOG_TIMING_MODES.CUSTOM_TIME ? (
            <DateTimeField
              label="Auto-log time"
              mode="time"
              value={new Date(2000, 0, 1, Math.floor(Number(form.scheduledMinuteOfDay || 720) / 60), Number(form.scheduledMinuteOfDay || 720) % 60)}
              onValueChange={(value) => setForm((current) => ({ ...current, scheduledMinuteOfDay: String(value.getHours() * 60 + value.getMinutes()) }))}
            />
          ) : null}
          {formError ? <Text tone="danger" accessibilityRole="alert">{formError}</Text> : null}
          <Button fullWidth disabled={saving} onPress={() => void save()}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create meal'}</Button>
        </ComposerContent>
      </ComposerShell>

      <BarcodeScannerNativeComposer open={barcodeOpen} onClose={() => setBarcodeOpen(false)} onResult={applyScannerResult} />
      <MealScannerNativeComposer open={mealScanOpen} onClose={() => setMealScanOpen(false)} onResult={applyScannerResult} />
    </>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: mobileLayoutTokens.pageGutter, paddingTop: spacingTokens.lg, paddingBottom: spacingTokens.xxl * 2 },
  header: { gap: spacingTokens.lg, marginBottom: spacingTokens.md },
  primaryActions: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacingTokens.sm },
  rowActions: { alignItems: 'center', flexDirection: 'row', gap: spacingTokens.xs },
  footer: { marginTop: spacingTokens.xl },
});
