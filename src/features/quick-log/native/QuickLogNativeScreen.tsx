import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { VirtualizedScreenList } from '@/components/lists';
import AdPlacement from '@/components/ads/AdPlacement';
import { Button, ComposerContent, ComposerShell, Input, Select, Text } from '@/components/primitives';
import { mobileLayoutTokens, spacingTokens } from '@/design/tokens';
import { ENTRY_SOURCE_TYPES } from '@/domain/dailyLogs';
import { getTodayKey } from '@/lib/utils/date';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useDailyLogStore } from '@/stores/dailyLogStore';
import { useTemplateStore } from '@/stores/templateStore';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import {
  GroupedSection,
  ListRow,
  NativeEmptyState,
  NativeErrorCard,
  SectionHeader,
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

type QuickLogForm = {
  name: string;
  category: string;
  servings: string;
  description: string;
  kcal: string;
  proteinG: string;
  carbsG: string;
  fatG: string;
  foodImage: Record<string, unknown> | null;
  pendingFoodImage: Record<string, unknown> | null;
};

type HubItem =
  | { key: string; type: 'section'; title: string; detail?: string }
  | { key: string; type: 'template'; template: Record<string, any> }
  | { key: string; type: 'recent'; entry: Record<string, any> }
  | { key: string; type: 'empty'; title: string; message: string }
  | { key: string; type: 'mealsLink' };

const EMPTY_FORM: QuickLogForm = {
  name: '', category: 'snack', servings: '1', description: '', kcal: '', proteinG: '', carbsG: '', fatG: '', foodImage: null, pendingFoodImage: null,
};

function formFromEntry(entry: Record<string, any>): QuickLogForm {
  return {
    ...EMPTY_FORM,
    name: String(entry.templateName || entry.name || ''),
    category: String(entry.category || 'snack'),
    servings: String(entry.servings || entry.defaultServings || 1),
    description: String(entry.description || ''),
    kcal: String(entry.kcal ?? ''),
    proteinG: String(entry.proteinG ?? ''),
    carbsG: String(entry.carbsG ?? ''),
    fatG: String(entry.fatG ?? ''),
    foodImage: (entry.foodImage as Record<string, unknown> | null) || null,
  };
}

function nutritionDetail(item: Record<string, any>) {
  const servings = Number(item.servings || item.defaultServings || 1);
  return `${Math.round(Number(item.kcal || 0))} kcal · ${Math.round(Number(item.proteinG || 0))}g protein · ${servings} serving${servings === 1 ? '' : 's'}`;
}

export default function QuickLogNativeScreen() {
  const session = useAuthSession();
  const uid = session.user?.uid || '';
  const todayEntries = useDailyLogStore((state) => state.todayEntries || []);
  const historyEntriesByDay = useDailyLogStore((state) => state.historyEntriesByDay || {});
  const error = useDailyLogStore((state) => String(state.todayError || ''));
  const saving = useDailyLogStore((state) => Boolean(state.entryLogging));
  const logCustomEntry = useDailyLogStore((state) => state.logCustomEntry);
  const logFromTemplate = useDailyLogStore((state) => state.logFromTemplate);
  const refreshTodayLog = useDailyLogStore((state) => state.refreshTodayLog);
  const templates = useTemplateStore((state) => state.templates || []);
  const templatesLoading = useTemplateStore((state) => Boolean(state.templatesLoading));
  const templateError = useTemplateStore((state) => String(state.templateError || ''));
  const loadTemplates = useTemplateStore((state) => state.loadTemplates);

  const [open, setOpen] = useState(false);
  const [barcodeOpen, setBarcodeOpen] = useState(false);
  const [mealScanOpen, setMealScanOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [query, setQuery] = useState('');
  const [advancedOpen, setAdvancedOpen] = useState(false);

  useEffect(() => {
    if (uid) void loadTemplates(uid, { quiet: true });
  }, [loadTemplates, uid]);

  const recentEntries = useMemo(() => {
    const all = [
      ...todayEntries,
      ...Object.values(historyEntriesByDay).flatMap((entries) => Array.isArray(entries) ? entries : []),
    ] as Record<string, any>[];
    const seen = new Set<string>();
    const unique: Record<string, any>[] = [];
    for (const entry of all) {
      const key = [
        String(entry.templateName || entry.name || '').trim().toLowerCase(),
        String(entry.category || ''),
        Math.round(Number(entry.kcal || 0)),
        Math.round(Number(entry.proteinG || 0)),
        Math.round(Number(entry.carbsG || 0)),
        Math.round(Number(entry.fatG || 0)),
      ].join('|');
      if (!key || seen.has(key)) continue;
      seen.add(key);
      unique.push(entry);
      if (unique.length >= 8) break;
    }
    return unique;
  }, [historyEntriesByDay, todayEntries]);

  const favorites = useMemo(
    () => templates.filter((template: any) => template?.favorite === true).slice(0, 8),
    [templates],
  );

  const normalizedQuery = query.trim().toLowerCase();
  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    const matchingTemplates = templates.filter((template: any) =>
      [template.name, template.description, template.category].some((value) => String(value || '').toLowerCase().includes(normalizedQuery)),
    );
    const matchingRecent = recentEntries.filter((entry: any) =>
      [entry.templateName, entry.name, entry.description, entry.category].some((value) => String(value || '').toLowerCase().includes(normalizedQuery)),
    );
    return [
      ...matchingTemplates.map((template: any) => ({ kind: 'template' as const, value: template })),
      ...matchingRecent.map((entry: any) => ({ kind: 'recent' as const, value: entry })),
    ].slice(0, 14);
  }, [normalizedQuery, recentEntries, templates]);

  const items = useMemo<HubItem[]>(() => {
    if (normalizedQuery) {
      const rows: HubItem[] = [{ key: 'search-section', type: 'section', title: 'Search results', detail: 'Saved meals and recent foods' }];
      if (!searchResults.length) {
        rows.push({ key: 'search-empty', type: 'empty', title: 'No matching foods yet', message: 'Try another name, scan a barcode, photograph a meal, or add nutrition manually.' });
        return rows;
      }
      searchResults.forEach((result, index) => {
        if (result.kind === 'template') rows.push({ key: `search-template-${String(result.value.id || index)}`, type: 'template', template: result.value });
        else rows.push({ key: `search-recent-${String(result.value.id || index)}-${index}`, type: 'recent', entry: result.value });
      });
      return rows;
    }

    const rows: HubItem[] = [{ key: 'recent-section', type: 'section', title: 'Recent', detail: 'Repeat common foods with one tap' }];
    if (recentEntries.length) {
      recentEntries.forEach((entry, index) => rows.push({ key: `recent-${String(entry.id || index)}-${index}`, type: 'recent', entry }));
    } else {
      rows.push({ key: 'recent-empty', type: 'empty', title: 'No recent foods yet', message: 'Items you log will become quick choices here.' });
    }

    rows.push({ key: 'favorites-section', type: 'section', title: 'Favorites', detail: 'Your fastest reusable choices' });
    if (favorites.length) {
      favorites.forEach((template: any, index: number) => rows.push({ key: `favorite-${String(template.id || index)}`, type: 'template', template }));
    } else {
      rows.push({ key: 'favorites-empty', type: 'empty', title: 'No favorites yet', message: 'Favorite a saved meal to keep it close at hand.' });
    }

    rows.push({ key: 'saved-meals-section', type: 'section', title: 'Saved meals' });
    templates.slice(0, 6).forEach((template: any, index: number) => rows.push({ key: `template-${String(template.id || index)}`, type: 'template', template }));
    rows.push({ key: 'meals-link', type: 'mealsLink' });
    return rows;
  }, [favorites, normalizedQuery, recentEntries, searchResults, templates]);

  function startManual(nextForm: QuickLogForm = EMPTY_FORM) {
    setForm(nextForm);
    setFormError('');
    setAdvancedOpen(Boolean(nextForm.description));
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
    setAdvancedOpen(Boolean(next.description));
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
      if (uploadedFoodImageForThisSave && persistedFoodImage) void firebaseDataService.implementation?.foodImages.deleteFoodImage(persistedFoodImage);
      setFormError('Unable to log this food. Check the values and try again.');
      return;
    }
    void triggerNativeHaptic('success');
    setForm(EMPTY_FORM); setFormError(''); setOpen(false);
  }

  async function logTemplate(template: Record<string, any>) {
    if (!uid) return;
    const created = await logFromTemplate(uid, template, Number(template.defaultServings || 1), getTodayKey(), { source: ENTRY_SOURCE_TYPES.QUICK_LOG });
    if (created) void triggerNativeHaptic('success');
  }

  async function logRecent(entry: Record<string, any>) {
    if (!uid) return;
    const created = await logCustomEntry(uid, {
      templateName: String(entry.templateName || entry.name || 'Food'),
      name: String(entry.name || entry.templateName || 'Food'),
      category: String(entry.category || 'snack'),
      description: String(entry.description || ''),
      servings: Number(entry.servings || entry.defaultServings || 1),
      kcal: Number(entry.kcal || 0),
      proteinG: Number(entry.proteinG || 0),
      carbsG: Number(entry.carbsG || 0),
      fatG: Number(entry.fatG || 0),
      foodImage: entry.foodImage || null,
      source: ENTRY_SOURCE_TYPES.QUICK_LOG,
    }, getTodayKey());
    if (created) void triggerNativeHaptic('success');
  }

  const header = (
    <View style={styles.header}>
      <Input
        accessibilityLabel="Search foods, meals, or recent items"
        placeholder="Search foods, meals, or recent items…"
        value={query}
        onChangeText={setQuery}
      />
      <GroupedSection title="Quick actions">
        <View style={styles.quickActions}>
          <Button variant="secondary" onPress={() => setBarcodeOpen(true)}>Barcode Scan</Button>
          <Button variant="secondary" onPress={() => setMealScanOpen(true)}>Meal Scan</Button>
          <Button variant="secondary" onPress={() => startManual()}>Manual</Button>
        </View>
      </GroupedSection>
      <NativeErrorCard message={error || templateError} onRetry={() => { if (uid) { void refreshTodayLog(uid); void loadTemplates(uid, { force: true }); } }} />
    </View>
  );

  return (
    <>
      <VirtualizedScreenList
        data={items}
        performanceProfile="feed"
        keyExtractor={(item: HubItem) => item.key}
        renderItem={({ item }: { item: HubItem }) => {
          if (item.type === 'section') {
            return <View style={styles.sectionHeader}><SectionHeader title={item.title} detail={item.detail} /></View>;
          }
          if (item.type === 'empty') {
            return <NativeEmptyState title={item.title} message={item.message} />;
          }
          if (item.type === 'mealsLink') {
            return <ListRow title="All saved meals" subtitle="Create, edit, auto-log, and reuse meal templates" onPress={() => router.push('/meals' as never)} />;
          }
          if (item.type === 'template') {
            const name = String(item.template.name || 'Saved meal');
            return (
              <ListRow
                title={name}
                subtitle={nutritionDetail(item.template)}
                leading={item.template.favorite === true ? <StatusBadge label="Favorite" active /> : undefined}
                onPress={() => startManual(formFromEntry(item.template))}
                trailing={<Button accessibilityLabel={`Log ${name}`} size="small" disabled={saving} onPress={() => void logTemplate(item.template)}>+</Button>}
              />
            );
          }
          const name = String(item.entry.templateName || item.entry.name || 'Food');
          return (
            <ListRow
              title={name}
              subtitle={nutritionDetail(item.entry)}
              onPress={() => startManual(formFromEntry(item.entry))}
              trailing={<Button accessibilityLabel={`Log ${name}`} size="small" disabled={saving} onPress={() => void logRecent(item.entry)}>+</Button>}
            />
          );
        }}
        ListHeaderComponent={header}
        ListFooterComponent={<View style={styles.footer}><AdPlacement placementKey="quickLogAfterSticky" /></View>}
        ListEmptyComponent={!templatesLoading ? <NativeEmptyState title="Ready when you are" message="Search, repeat a recent food, scan something, or add nutrition manually." action={<Button onPress={() => startManual()}>Add food</Button>} /> : null}
        contentContainerStyle={styles.content}
      />

      <ComposerShell open={open} title="Log food" onClose={() => setOpen(false)}>
        <ComposerContent>
          <Input label="Food name" keyboardIntent="name" value={form.name} onChangeText={(value) => setForm((current) => ({ ...current, name: value }))} />
          <Select label="Meal" value={form.category} options={CATEGORY_OPTIONS} onValueChange={(value) => setForm((current) => ({ ...current, category: value }))} />
          <Input label="Servings" keyboardIntent="decimal" value={form.servings} onChangeText={(value) => setForm((current) => ({ ...current, servings: value }))} />
          <Input label="Calories" keyboardIntent="decimal" value={form.kcal} onChangeText={(value) => setForm((current) => ({ ...current, kcal: value }))} />
          <Input label="Protein (g)" keyboardIntent="decimal" value={form.proteinG} onChangeText={(value) => setForm((current) => ({ ...current, proteinG: value }))} />
          <Input label="Carbs (g)" keyboardIntent="decimal" value={form.carbsG} onChangeText={(value) => setForm((current) => ({ ...current, carbsG: value }))} />
          <Input label="Fat (g)" keyboardIntent="decimal" value={form.fatG} onChangeText={(value) => setForm((current) => ({ ...current, fatG: value }))} />
          <Button variant="plain" onPress={() => setAdvancedOpen((current) => !current)}>{advancedOpen ? 'Hide optional details' : 'Add optional details'}</Button>
          {advancedOpen ? <Input label="Description" value={form.description} onChangeText={(value) => setForm((current) => ({ ...current, description: value }))} multiline /> : null}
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
  content: { paddingHorizontal: mobileLayoutTokens.pageGutter, paddingTop: spacingTokens.lg, paddingBottom: spacingTokens.xxl * 2 },
  header: { gap: spacingTokens.lg, marginBottom: spacingTokens.md },
  quickActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacingTokens.sm, padding: spacingTokens.md },
  sectionHeader: { marginTop: spacingTokens.lg, marginBottom: spacingTokens.xs },
  footer: { marginTop: spacingTokens.xl },
});
