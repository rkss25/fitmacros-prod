import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { previewIcons, type PreviewIconComponent } from '../foundation/icons';
import { hexToRgba } from '../foundation/material';
import { previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { PREVIEW_SEARCH_INDEX } from '../navigation/routes';
import { usePreviewState } from '../state/PreviewStateProvider';
import type { MealCategory, PreviewRoute } from '../state/types';
import { AnchoredPopover, CameraCaptureShell, ComposerLayout, ConfirmationDialogShell, ModalWindowShell } from './Overlays';
import { PreviewText } from './PreviewText';
import { Button, IconButton, CircularActionButton } from './Button';
import { FormControl } from './FormControl';
import { FoodThumbnail, WeightThumbnail, RecordList, RecordSection } from './Records';
import { FoodEntryRow, InlineNutritionMetrics } from './DomainRows';
import { SearchField, SelectionChips, SwitchControl } from './Controls';
import { AutoLogComposer, MealCategoryPicker, MEAL_CATEGORY_OPTIONS } from './FoodWorkspace';
import { EditScenarioComposer } from './Simulator';
import { MetricRing } from './Analytics';

const CATEGORIES = MEAL_CATEGORY_OPTIONS;

export function PreviewOverlayHost() {
  const { state, dispatch } = usePreviewState();
  const overlay = state.overlay;
  if (!overlay) return null;

  if (overlay.type === 'search') return <PreviewSearchSheet />;
  if (overlay.type === 'camera') {
    return <CameraCaptureShell mode={overlay.mode} onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })} onComplete={() => { dispatch({ type: 'INCREMENT_ASSISTED_USAGE', kind: overlay.mode }); dispatch({ type: 'SET_OVERLAY', overlay: { type: 'manual-food', source: overlay.mode } }); }} />;
  }
  if (overlay.type === 'food-category') return <FoodCategoryPopover templateId={overlay.templateId} />;
  if (overlay.type === 'food-details') return <FoodDetailsSheet logId={overlay.logId} />;
  if (overlay.type === 'history-day') return <HistoryDayDetailsSheet date={overlay.date} />;
  if (overlay.type === 'adjustment-add-food') return <AdjustmentAddFoodSheet date={overlay.date} />;
  if (overlay.type === 'weight-checkin') return <WeightCheckInComposer />;
  if (overlay.type === 'manual-food') return <ManualFoodComposer source={overlay.source} templateId={overlay.templateId} />;
  if (overlay.type === 'voice') return <VoiceCapture />;
  if (overlay.type === 'auto-log') {
    const template = state.foodTemplates.find((item) => item.id === overlay.templateId);
    if (!template) return null;
    return <AutoLogComposer template={template} nextOccurrenceId={`preview-occ-${state.nextId}`} onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })} onSave={({ occurrences, startDate, endDate, days }) => dispatch({ type: 'SAVE_AUTO_LOG', templateId: template.id, enabled: true, occurrences, startDate, endDate, days })} />;
  }
  if (overlay.type === 'manage-menu') return <ManageMenu templateId={overlay.templateId} />;
  if (overlay.type === 'edit-scenario') return <EditScenarioComposer scenario={state.simulator} onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })} onReset={() => { dispatch({ type: 'SET_OVERLAY', overlay: null }); dispatch({ type: 'SET_TOAST', message: 'Scenario reset to current values.', tone: 'info' }); }} onApply={(next) => { (Object.keys(next) as Array<keyof typeof next>).forEach((key) => dispatch({ type: 'UPDATE_SIMULATOR', key, value: next[key] })); dispatch({ type: 'SET_OVERLAY', overlay: null }); dispatch({ type: 'SET_TOAST', message: 'Simulation updated.' }); }} />;
  if (overlay.type === 'confirm') return <ConfirmationOverlay subject={overlay.subject} action={overlay.action} templateId={overlay.templateId} logId={overlay.logId} checkInId={overlay.checkInId} />;
  return null;
}

function PreviewSearchSheet() {
  const theme = usePreviewTheme();
  const { dispatch } = usePreviewState();
  const [query, setQuery] = useState('');
  const [activeSearchIndex, setActiveSearchIndex] = useState(-1);
  const Forward = previewIcons.forward;
  const close = () => dispatch({ type: 'SET_OVERLAY', overlay: null });
  const searchResults = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return PREVIEW_SEARCH_INDEX
      .filter((item) => item.group !== 'preview')
      .filter((item) => [item.label, item.description, ...item.keywords].join(' ').toLowerCase().includes(normalized))
      .slice(0, 6);
  }, [query]);
  const activate = (route?: PreviewRoute) => {
    const selected = route || searchResults[activeSearchIndex >= 0 ? activeSearchIndex : 0]?.route;
    if (!selected) return;
    dispatch({ type: 'NAVIGATE', route: selected });
  };

  return (
    <ModalWindowShell title="Search" closeLabel="Close search" maxWidth={560} onClose={close}>
      <SearchField
        value={query}
        onChangeText={(value) => { setQuery(value); setActiveSearchIndex(-1); }}
        placeholder="Search fitmacros"
        autoFocus
        onEscape={close}
        onKeyPress={(key) => {
          if (key === 'ArrowDown') setActiveSearchIndex((current) => searchResults.length ? Math.min(current + 1, searchResults.length - 1) : -1);
          else if (key === 'ArrowUp') setActiveSearchIndex((current) => current <= 0 ? -1 : current - 1);
          else if (key === 'Enter') activate();
        }}
        onSubmit={() => activate()}
      />
      {query.trim() ? (
        <View style={styles.searchResults}>
          {searchResults.length ? searchResults.map((item, index) => {
            const Icon = previewIcons[item.icon];
            const active = index === activeSearchIndex;
            return (
              <Pressable
                key={item.route}
                accessibilityRole="button"
                accessibilityLabel={`Open ${item.label}`}
                onPress={() => activate(item.route)}
                style={({ pressed }) => [styles.searchResult, { backgroundColor: active || pressed ? theme.colors.surfaceSoft : 'transparent' }]}
              >
                <Icon size={16} color={theme.accent.foreground} />
                <View style={styles.searchResultCopy}>
                  <PreviewText variant="label" numberOfLines={1} style={styles.searchResultTitle}>{item.label}</PreviewText>
                  <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.searchResultDetail}>{item.description}</PreviewText>
                </View>
                <Forward size={14} color={theme.colors.neutralIcon} />
              </Pressable>
            );
          }) : <PreviewText variant="caption" tone="muted" style={styles.searchEmpty}>No matching pages or features.</PreviewText>}
        </View>
      ) : <PreviewText variant="caption" tone="muted">Search pages, settings, and Preview features.</PreviewText>}
    </ModalWindowShell>
  );
}


function FoodDetailsSheet({ logId }: { logId: string }) {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const log = state.foodLogs.find((item) => item.id === logId);
  const template = log ? state.foodTemplates.find((item) => item.id === log.templateId) : undefined;
  if (!log) return null;
  const close = () => dispatch({ type: 'SET_OVERLAY', overlay: null });
  const description = log.description || template?.description || 'Logged food';
  const serving = log.serving || template?.serving || '1 serving';
  const details = log.details || template?.details || buildFoodDetailExplanation(log.name, description, serving);
  const loggedAt = log.timestamp.startsWith(state.homeDate) ? `Today, ${formatTime(log.timestamp)}` : formatDateTime(log.timestamp);
  return (
    <ModalWindowShell variant="details" title="Food Details" closeLabel="Close food details" maxWidth={520} onClose={close}>
      <View style={styles.foodDetailTop}>
        <FoodThumbnail label={log.name} size={82} photoAttached />
        <View style={styles.foodDetailCopy}>
          <PreviewText variant="section">{log.name}</PreviewText>
          <PreviewText variant="detail" tone="muted">{description}</PreviewText>
        </View>
      </View>

      <View style={[styles.foodMetaRow, { borderTopColor: theme.colors.divider, borderBottomColor: theme.colors.divider }]}>
        <FoodMetaItem icon={previewIcons.weight} label="Serving" value={serving} />
        <FoodMetaItem icon={previewIcons.mealLog} label="Meal" value={log.category} divider />
        <FoodMetaItem icon={previewIcons.calendar} label="Logged at" value={loggedAt} divider />
      </View>

      <View accessibilityLabel={`${log.calories.toLocaleString()} calories, ${log.proteinG} grams protein, ${log.carbsG} grams carbohydrates, ${log.fatG} grams fat`} style={styles.foodDetailMetrics}>
        <FoodDetailMetric icon={previewIcons.calories} color={theme.metrics.calories} label="Calories" value={`${log.calories.toLocaleString()} kcal`} />
        <FoodDetailMetric icon={previewIcons.protein} color={theme.metrics.protein} label="Protein" value={`${log.proteinG} g`} />
        <FoodDetailMetric icon={previewIcons.carbs} color={theme.metrics.carbs} label="Carbs" value={`${log.carbsG} g`} />
        <FoodDetailMetric icon={previewIcons.fats} color={theme.metrics.fats} label="Fats" value={`${log.fatG} g`} />
      </View>

      <View style={[styles.foodDetailsNarrative, { borderTopColor: theme.colors.divider }]}>
        <PreviewText variant="label">Food information</PreviewText>
        <PreviewText variant="detail" tone="muted" style={styles.foodDetailsNarrativeText}>{details}</PreviewText>
      </View>
    </ModalWindowShell>
  );
}

function HistoryDayDetailsSheet({ date }: { date: string }) {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const logs = state.foodLogs.filter((item) => item.timestamp.startsWith(date)).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const displayLogs = logs.length ? logs : state.foodLogs.slice(0, 4).map((item, index) => ({ ...item, id: `${date}-sample-${index}`, timestamp: `${date}T${String(12 + index).padStart(2, '0')}:15:00.000Z` }));
  const totals = displayLogs.reduce((sum, item) => ({ calories: sum.calories + item.calories, protein: sum.protein + item.proteinG, carbs: sum.carbs + item.carbsG, fats: sum.fats + item.fatG }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
  return (
    <ModalWindowShell
      title={formatDate(date)}
      maxWidth={640}
      onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}
      footer={<Button fullWidth onPress={() => { dispatch({ type: 'SET_ADJUSTMENT_DATE', date }); dispatch({ type: 'SET_HISTORY_MODE', mode: 'adjustment' }); }}>Adjustment</Button>}
    >
      <InlineNutritionMetrics calories={totals.calories} proteinG={totals.protein} carbsG={totals.carbs} fatG={totals.fats} style={styles.modalNutritionSummary} />
      <RecordSection title="Foods logged" icon={<previewIcons.mealLog size={18} color={theme.accent.foreground} />} count={displayLogs.length}>
        <RecordList items={displayLogs} keyExtractor={(log) => log.id} emptyText="No foods logged." renderItem={(log) => <FoodEntryRow food={log} logged={log} />} />
      </RecordSection>
    </ModalWindowShell>
  );
}

function AdjustmentAddFoodSheet({ date }: { date: string }) {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const [query, setQuery] = useState('');
  const [pendingFoodId, setPendingFoodId] = useState<string | null>(null);
  const visible = state.foodTemplates.filter((item) => item.source === 'template').filter((item) => item.name.toLowerCase().includes(query.trim().toLowerCase()));
  const logs = state.foodLogs.filter((item) => item.timestamp.startsWith(date));
  const totals = logs.reduce((sum, item) => ({ calories: sum.calories + item.calories, protein: sum.protein + item.proteinG, carbs: sum.carbs + item.carbsG, fats: sum.fats + item.fatG }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
  const Add = previewIcons.add;
  return (
    <ComposerLayout title={`Add food · ${formatDate(date)}`} onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}>
      <InlineNutritionMetrics calories={totals.calories} proteinG={totals.protein} carbsG={totals.carbs} fatG={totals.fats} style={styles.modalNutritionSummary} />
      <SearchField value={query} onChangeText={setQuery} placeholder="Search your food library" />
      <RecordSection title="Available Foods" icon={<previewIcons.mealLog size={18} color={theme.accent.foreground} />} count={visible.length}>
      <RecordList items={visible} keyExtractor={(food) => food.id} resetKey={query} emptyText="No foods match this search." renderItem={(food) => (
        <View key={food.id}>
          <FoodEntryRow food={food}
            trailing={<CircularActionButton label={`Add ${food.name}`} tone="accent" size={30} onPress={() => setPendingFoodId((current) => current === food.id ? null : food.id)} icon={<Add size={17} color="#FFFFFF" />} />}
          />
          {pendingFoodId === food.id ? (
            <View style={[styles.inlineCategoryPicker, { backgroundColor: theme.colors.surfaceSoft, borderColor: theme.colors.border }]}>
              <PreviewText variant="caption" tone="muted">Log as</PreviewText>
              <MealCategoryPicker compact onSelect={(category) => {
                dispatch({ type: 'LOG_FOOD_ON_DATE', templateId: food.id, category, date });
                setPendingFoodId(null);
              }} />
            </View>
          ) : null}
        </View>
      )} />
      </RecordSection>
    </ComposerLayout>
  );
}

function WeightCheckInComposer() {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const [weight, setWeight] = useState(String(state.profile.currentWeightKg));
  const [photoAttached, setPhotoAttached] = useState(false);
  const Photo = previewIcons.photo;
  const close = () => dispatch({ type: 'SET_OVERLAY', overlay: null });
  const submit = () => {
    const value = Number(weight);
    if (!Number.isFinite(value) || value <= 0) return;
    dispatch({ type: 'ADD_WEIGHT_CHECKIN', weightKg: value, photoAttached });
    close();
  };
  return (
    <ComposerLayout
      title="Weight Check-In"
      onClose={close}
      footer={(
        <View style={styles.modalActionRow}>
          <Button variant="secondary" style={styles.modalActionButton} onPress={close}>Cancel</Button>
          <Button style={styles.modalActionButton} onPress={submit}>Check-in</Button>
        </View>
      )}
    >
      <PreviewText variant="caption" tone="muted">Record a timestamped weight check-in. A photo is optional.</PreviewText>
      <View style={styles.weightCheckInTop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={photoAttached ? 'Change weight check-in photo' : 'Add weight check-in photo'}
          onPress={() => setPhotoAttached((value) => !value)}
          style={styles.weightPhotoAction}
        >
          <WeightThumbnail size={72} hasPhoto={photoAttached} />
          <View style={[styles.photoBadge, { backgroundColor: theme.colors.surfaceRaised }]}><Photo size={14} color={theme.accent.foreground} /></View>
        </Pressable>
        <View style={styles.weightCheckInCopy}>
          <FormControl label="Weight (kg)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
          <PreviewText variant="caption" tone="muted">{photoAttached ? 'Photo attached to this check-in.' : 'Tap the visual to add an optional photo.'}</PreviewText>
        </View>
      </View>
    </ComposerLayout>
  );
}
function FoodDetailMetric({ icon: Icon, color, label, value }: { icon: PreviewIconComponent; color: string; label: string; value: string }) {
  const theme = usePreviewTheme();
  return (
    <View style={[styles.foodDetailMetric, { backgroundColor: hexToRgba(color, theme.mode === 'dark' ? 0.11 : 0.08), borderColor: hexToRgba(color, theme.mode === 'dark' ? 0.20 : 0.15) }]}>
      <Icon size={18} color={color} />
      <PreviewText variant="caption" tone="muted" style={styles.foodDetailMetricLabel}>{label}</PreviewText>
      <PreviewText variant="label" style={styles.foodDetailMetricValue}>{value}</PreviewText>
    </View>
  );
}

function FoodMetaItem({ icon: Icon, label, value, divider = false }: { icon: PreviewIconComponent; label: string; value: string; divider?: boolean }) {
  const theme = usePreviewTheme();
  return (
    <View style={[styles.foodMetaItem, divider && styles.foodMetaItemDivider, divider && { borderLeftColor: theme.colors.divider }]}>
      <View style={[styles.foodMetaIcon, { backgroundColor: theme.colors.surfaceNeutral }]}>
        <Icon size={16} color={theme.colors.neutralIcon} />
      </View>
      <View style={styles.foodMetaCopy}>
        <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.foodMetaLabel}>{label}</PreviewText>
        <PreviewText variant="label" numberOfLines={1} style={styles.foodMetaValue}>{value}</PreviewText>
      </View>
    </View>
  );
}

function buildFoodDetailExplanation(name: string, description: string, serving: string) {
  return `Nutrition is based on the saved ${serving} serving for ${name}${description ? ` (${description.toLowerCase()})` : ''}. Portion size, preparation method, sauces, oils and brand differences can change the estimate.`;
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}
function formatTime(timestamp: string) {
  return new Date(timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
}
function formatDateTime(timestamp: string) {
  return `${new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })} · ${formatTime(timestamp)}`;
}

function FoodCategoryPopover({ templateId }: { templateId: string }) {
  const { state, dispatch } = usePreviewState();
  const item = state.foodTemplates.find((food) => food.id === templateId);
  const rowIndex = Math.max(0, state.foodTemplates.findIndex((food) => food.id === templateId));
  const anchorTop = Math.min(420, 190 + rowIndex * 46);
  return (
    <AnchoredPopover top={anchorTop} onDismiss={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}>
      <PreviewText variant="caption" tone="muted">Log {item?.name || 'food'} as</PreviewText>
      <MealCategoryPicker onSelect={(category) => {
        dispatch({ type: 'SET_QUICK_LOG_ACTION', templateId, status: 'loading' });
        dispatch({ type: 'SET_OVERLAY', overlay: null });
        setTimeout(() => {
          dispatch({ type: 'LOG_FOOD', templateId, category });
          setTimeout(() => dispatch({ type: 'CLEAR_QUICK_LOG_ACTION' }), 700);
        }, 350);
      }} />
    </AnchoredPopover>
  );
}

function ManualFoodComposer({ source, templateId }: { source: 'manual' | 'photo' | 'barcode' | 'voice'; templateId?: string }) {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const existing = templateId ? state.foodTemplates.find((item) => item.id === templateId) : undefined;
  const preset = useMemo(() => {
    if (existing) return existing;
    if (source === 'photo') return { name: 'Chicken & Rice Bowl', description: 'Grilled chicken, brown rice and broccoli', details: 'Estimated from the identified chicken, brown rice and broccoli portions in the captured meal photo. Review serving size and preparation if oils, sauces or extras were used.', serving: '1 bowl', calories: 520, proteinG: 42, carbsG: 55, fatG: 14 };
    if (source === 'barcode') return { name: 'Protein Yogurt', description: 'High-protein vanilla yogurt', details: 'Nutrition was read from the matched packaged-food profile for one cup. Confirm the serving size against the label if the container contains multiple servings.', serving: '1 cup', calories: 160, proteinG: 20, carbsG: 12, fatG: 3 };
    if (source === 'voice') return { name: 'Turkey Sandwich', description: 'Turkey, lettuce and tomato on whole-grain bread', details: 'Estimated from the described sandwich ingredients and a one-sandwich serving. Condiments, cheese, bread size and extra fillings can change the result.', serving: '1 sandwich', calories: 430, proteinG: 30, carbsG: 46, fatG: 12 };
    return { name: '', description: '', details: '', serving: '1 serving', calories: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  }, [existing, source]);
  const [name, setName] = useState(preset.name);
  const [description, setDescription] = useState(preset.description);
  const [serving, setServing] = useState(preset.serving);
  const [photoAttached, setPhotoAttached] = useState(existing?.photoAttached || source === 'photo');
  const [calories, setCalories] = useState(String(preset.calories));
  const [protein, setProtein] = useState(String(preset.proteinG));
  const [carbs, setCarbs] = useState(String(preset.carbsG));
  const [fat, setFat] = useState(String(preset.fatG));
  const [details, setDetails] = useState(preset.details || '');
  const [saveAsTemplate, setSaveAsTemplate] = useState(true);
  const [chooseCategory, setChooseCategory] = useState(false);
  const sourceLabel = existing ? 'Edit Food' : 'Add Food';
  const saveNew = (category: MealCategory) => dispatch({
    type: 'SAVE_MANUAL_FOOD',
    name,
    description,
    details,
    photoAttached,
    serving,
    calories: Number(calories) || 0,
    proteinG: Number(protein) || 0,
    carbsG: Number(carbs) || 0,
    fatG: Number(fat) || 0,
    category,
    saveAsTemplate,
  });

  return (
    <ComposerLayout
      title={sourceLabel}
      onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}
      footer={existing ? (
        <Button fullWidth onPress={() => dispatch({ type: 'UPDATE_TEMPLATE', templateId: existing.id, patch: { name, description, details, photoAttached, serving, calories: Number(calories) || 0, proteinG: Number(protein) || 0, carbsG: Number(carbs) || 0, fatG: Number(fat) || 0 } })}>Update Food</Button>
      ) : chooseCategory ? (
        <View style={styles.categoryFooter}>
          <PreviewText variant="label">Log this food as</PreviewText>
          <MealCategoryPicker compact onSelect={saveNew} />
          <Button fullWidth variant="tertiary" size="small" onPress={() => setChooseCategory(false)}>Back</Button>
        </View>
      ) : (
        <Button fullWidth onPress={() => setChooseCategory(true)}>Log / Save Food</Button>
      )}
    >
      <View style={styles.manualTop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Change food photo"
          onPress={() => setPhotoAttached((value) => !value)}
          style={styles.manualPhoto}
        >
          <FoodThumbnail label={name || (source === 'barcode' ? 'Protein Yogurt' : 'Food')} size={88} placeholder={!photoAttached} photoAttached={photoAttached} />
          <View style={[styles.photoBadge, { backgroundColor: theme.colors.surfaceRaised }]}><previewIcons.photo size={14} color={theme.accent.foreground} /></View>
        </Pressable>
        <View style={styles.manualTopCopy}>
          <FormControl label="Food Name" value={name} onChangeText={setName} placeholder="Food name" />
          <FormControl value={description} onChangeText={setDescription} placeholder="Short description" />
        </View>
      </View>

      <View style={[styles.nutritionEditor, { backgroundColor: theme.colors.surfaceSoft, borderColor: theme.colors.border }]}>
        <PreviewText variant="caption" tone="muted">Nutrition ({serving})</PreviewText>
        <View style={styles.nutritionEditorRow}>
          <NutritionEditCell label="Calories" suffix="kcal" value={calories} onChange={setCalories} color={theme.metrics.calories} />
          <NutritionEditCell label="Protein" suffix="g" value={protein} onChange={setProtein} color={theme.metrics.protein} />
          <NutritionEditCell label="Carbs" suffix="g" value={carbs} onChange={setCarbs} color={theme.metrics.carbs} />
          <NutritionEditCell label="Fat" suffix="g" value={fat} onChange={setFat} color={theme.metrics.fats} />
        </View>
      </View>

      <FormControl label="Default serving weight / portion" value={serving} onChangeText={setServing} placeholder="e.g. 150 g" />
      <FormControl
        label="Full Details (Optional)"
        value={details}
        onChangeText={setDetails}
        multiline
        numberOfLines={4}
        placeholder="e.g. brand, cooking method, ingredients, portion size, or any other details…"
      />

      {!existing ? (
        <View style={[styles.switchRow, { borderColor: theme.colors.border }]}>
          <View style={styles.switchCopy}><PreviewText variant="label">Save as Template</PreviewText><PreviewText variant="caption" tone="muted">Save this food for quick logging later.</PreviewText></View>
          <SwitchControl label="Save as Template" value={saveAsTemplate} onValueChange={setSaveAsTemplate} />
        </View>
      ) : null}
      {source !== 'manual' && !existing ? <PreviewText variant="caption" tone="muted">Review the identified food details before logging or saving the food.</PreviewText> : null}
    </ComposerLayout>
  );
}

function NutritionEditCell({ label, suffix, value, onChange, color }: { label: string; suffix: string; value: string; onChange: (value: string) => void; color: string }) {
  return (
    <View style={styles.nutritionEditCell}>
      <FormControl accessibilityLabel={label} value={value} onChangeText={onChange} keyboardType="decimal-pad" style={styles.nutritionInput} />
      <PreviewText variant="caption" style={{ color }}>{label}</PreviewText>
      <PreviewText variant="caption" tone="muted">{suffix}</PreviewText>
    </View>
  );
}

function VoiceCapture() {
  const theme = usePreviewTheme();
  const { dispatch } = usePreviewState();
  const [phase, setPhase] = useState<'recording' | 'processing'>('recording');
  const Mic = previewIcons.voice;
  const stopAndProcess = () => {
    if (phase !== 'recording') return;
    setPhase('processing');
    dispatch({ type: 'INCREMENT_ASSISTED_USAGE', kind: 'voice' });
    setTimeout(() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'manual-food', source: 'voice' } }), 700);
  };
  return (
    <ComposerLayout title="Log Food with Voice" onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}>
      <View style={styles.voiceContent}>
        <PreviewText variant="detail" tone="muted" style={styles.center}>Tell us what you ate or drank. We'll identify it and estimate the nutrition details for your review.</PreviewText>
        <View style={[styles.voiceCircleOuter, { backgroundColor: `${theme.accent.base}14` }]}>
          <View style={[styles.voiceCircleMid, { backgroundColor: `${theme.accent.base}22` }]}>
            <View style={[styles.voiceCircle, { backgroundColor: theme.accent.base }]}><Mic size={38} color="#FFFFFF" /></View>
          </View>
        </View>
        <PreviewText variant="section">{phase === 'recording' ? 'Listening…' : 'Processing…'}</PreviewText>
        {phase === 'recording' ? (
          <View style={styles.waveform} accessibilityLabel="Recording waveform">
            {[16, 28, 20, 36, 24, 42, 30, 18, 34, 26, 40, 22, 31, 17, 27, 37, 23, 32].map((height, index) => <View key={index} style={[styles.waveBar, { height, backgroundColor: theme.accent.base }]} />)}
          </View>
        ) : <ActivityIndicator size="small" color={theme.accent.foreground} />}
        <View style={[styles.voicePromptCard, { backgroundColor: theme.colors.surfaceSoft, borderColor: theme.colors.border }]}>
          <PreviewText variant="caption" tone="muted">Try saying:</PreviewText>
          <PreviewText variant="caption">“I had a grilled chicken breast with rice and broccoli.”</PreviewText>
          <PreviewText variant="caption">“I drank a protein shake after my workout.”</PreviewText>
          <PreviewText variant="caption">“I ate two eggs and a slice of toast.”</PreviewText>
        </View>
        {phase === 'recording' ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Stop voice recording" onPress={stopAndProcess} style={styles.stopRecordingButton}>
            <View style={styles.stopRecordingSquare} />
          </Pressable>
        ) : null}
        <PreviewText variant="caption" tone="muted">{phase === 'recording' ? 'Tap to stop' : 'Preparing your food details…'}</PreviewText>
      </View>
    </ComposerLayout>
  );
}

function ManageMenu({ templateId }: { templateId: string }) {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const template = state.foodTemplates.find((item) => item.id === templateId);
  if (!template) return null;
  const manageable = state.foodTemplates.filter((item) => item.source !== 'system');
  const rowIndex = Math.max(0, manageable.findIndex((item) => item.id === templateId));
  const anchorTop = Math.min(420, 165 + rowIndex * 46);
  return (
    <AnchoredPopover top={anchorTop} onDismiss={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}>
      <MenuAction icon={previewIcons.edit} label="Edit" color={theme.accent.foreground} onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'manual-food', source: 'manual', templateId } })} />
      <MenuAction icon={previewIcons.status} label={template.enabled ? 'Disable' : 'Enable'} color={theme.accent.foreground} onPress={() => dispatch({ type: 'TOGGLE_TEMPLATE', templateId })} />
      <MenuAction icon={previewIcons.delete} label="Delete" color={theme.status.error} onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'confirm', subject: template.name, action: 'delete-template', templateId } })} />
    </AnchoredPopover>
  );
}

function MenuAction({ icon: Icon, label, color, onPress }: { icon: typeof previewIcons.edit; label: string; color: string; onPress: () => void }) {
  return <Pressable accessibilityRole="menuitem" onPress={onPress} style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.66 }]}><Icon size={18} color={color} /><PreviewText variant="label" style={{ color }}>{label}</PreviewText></Pressable>;
}

function ConfirmationOverlay({
  subject,
  action,
  templateId,
  logId,
  checkInId,
}: {
  subject: string;
  action: 'delete-template' | 'delete-account' | 'delete-food-log' | 'delete-weight-checkin';
  templateId?: string;
  logId?: string;
  checkInId?: string;
}) {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const foodLog = action === 'delete-food-log' && logId ? state.foodLogs.find((item) => item.id === logId) : undefined;
  const close = () => dispatch({ type: 'SET_OVERLAY', overlay: null });
  const confirm = () => {
    if (action === 'delete-template' && templateId) dispatch({ type: 'DELETE_TEMPLATE', templateId });
    else if (action === 'delete-food-log' && logId) dispatch({ type: 'DELETE_FOOD_LOG', logId });
    else if (action === 'delete-weight-checkin' && checkInId) dispatch({ type: 'DELETE_WEIGHT_CHECKIN', checkInId });
    else {
      close();
      dispatch({ type: 'SET_TOAST', message: 'Account deletion confirmed.', tone: 'info' });
    }
  };
  const title = action === 'delete-account'
    ? 'Delete account?'
    : action === 'delete-template'
      ? 'Delete template?'
      : action === 'delete-food-log'
        ? 'Delete food entry?'
        : 'Delete record?';
  const description = foodLog
    ? `Removing ${foodLog.name} from today's Food Log cannot be undone.`
    : 'This action cannot be undone.';

  return (
    <ConfirmationDialogShell
      title={title}
      onClose={close}
      actions={(
        <>
          <Button variant="secondary" style={styles.confirmationAction} onPress={close}>Cancel</Button>
          <Button variant="destructive-filled" style={styles.confirmationAction} onPress={confirm}>Delete</Button>
        </>
      )}
    >
      <PreviewText variant="detail" tone="muted" style={styles.confirmationDescription}>{description}</PreviewText>
      {foodLog ? (
        <View style={styles.confirmationRecord}>
          <FoodEntryRow food={foodLog} logged={foodLog} compact />
        </View>
      ) : (
        <View style={[styles.confirmationCopy, { backgroundColor: theme.colors.surfaceNeutral, borderColor: theme.colors.divider }]}>
          <PreviewText variant="label">{subject}</PreviewText>
        </View>
      )}
    </ConfirmationDialogShell>
  );
}
const styles = StyleSheet.create({
  searchResults: { gap: 4 },
  searchResult: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 },
  searchResultCopy: { flex: 1, minWidth: 0 },
  searchResultTitle: { fontSize: 12.5, lineHeight: 16, fontWeight: '600' },
  searchResultDetail: { fontSize: 10.5, lineHeight: 14 },
  searchEmpty: { paddingHorizontal: 12, paddingVertical: 14, textAlign: 'center' },
  menuRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs, paddingHorizontal: previewSpacing.xs },
  categoryDot: { width: 8, height: 8, borderRadius: 4 },
  manualTop: { flexDirection: 'row', gap: previewSpacing.sm, alignItems: 'flex-start' },
  weightCheckInTop: { flexDirection: 'row', gap: previewSpacing.sm, alignItems: 'center' },
  weightPhotoAction: { position: 'relative', flexShrink: 0 },
  weightCheckInCopy: { flex: 1, minWidth: 0, gap: 4 },
  manualTopCopy: { flex: 1, gap: previewSpacing.xs },
  manualPhoto: { position: 'relative' },
  photoBadge: { position: 'absolute', right: -3, bottom: -3, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(120,128,123,0.22)' },
  nutritionEditor: { borderWidth: 1, borderRadius: 10, padding: previewSpacing.xs, gap: 5 },
  nutritionEditorRow: { flexDirection: 'row', gap: 4 },
  nutritionEditCell: { flex: 1, minWidth: 62, alignItems: 'center', gap: 0 },
  nutritionInput: { minHeight: 34, width: '100%', paddingHorizontal: 2, textAlign: 'center', fontWeight: '700' },
  switchRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm, borderWidth: 1, borderRadius: 10, paddingHorizontal: previewSpacing.xs },
  switchCopy: { flex: 1 },
  categoryFooter: { gap: previewSpacing.xs },
  voiceContent: { alignItems: 'center', gap: previewSpacing.sm, paddingVertical: previewSpacing.lg },
  voiceCircleOuter: { width: 148, height: 148, borderRadius: 74, alignItems: 'center', justifyContent: 'center' },
  voiceCircleMid: { width: 122, height: 122, borderRadius: 61, alignItems: 'center', justifyContent: 'center' },
  voiceCircle: { width: 86, height: 86, borderRadius: 43, alignItems: 'center', justifyContent: 'center' },
  waveform: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3 },
  waveBar: { width: 3, borderRadius: 2 },
  voicePromptCard: { width: '100%', borderWidth: 1, borderRadius: 10, padding: previewSpacing.sm, gap: 5 },
  stopRecordingButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#FFF2F2', borderWidth: 1, borderColor: '#F0CACA', alignItems: 'center', justifyContent: 'center' },
  stopRecordingSquare: { width: 15, height: 15, borderRadius: 3, backgroundColor: '#D94B4B' },
  center: { textAlign: 'center' },
  foodDetailTop: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm },
  foodDetailCopy: { flex: 1, minWidth: 0, gap: 2 },
  foodMetaRow: { flexDirection: 'row', alignItems: 'stretch', borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: previewSpacing.xs },
  foodMetaItem: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 6 },
  foodMetaItemDivider: { borderLeftWidth: StyleSheet.hairlineWidth },
  foodMetaIcon: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  foodMetaCopy: { flex: 1, minWidth: 0, gap: 0 },
  foodMetaLabel: { fontSize: 9.5, lineHeight: 12 },
  foodMetaValue: { fontSize: 11, lineHeight: 14 },
  foodDetailMetrics: { flexDirection: 'row', gap: 6 },
  foodDetailMetric: { flex: 1, minHeight: 72, borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 1, paddingVertical: 6, paddingHorizontal: 3 },
  foodDetailMetricLabel: { fontSize: 9.5, lineHeight: 12 },
  foodDetailMetricValue: { fontSize: 13, lineHeight: 17, fontWeight: '700', textAlign: 'center' },
  modalNutritionSummary: { paddingHorizontal: 2, paddingVertical: previewSpacing.xs },
  foodDetailsNarrative: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: previewSpacing.sm, gap: 4 },
  foodDetailsNarrativeText: { lineHeight: 18 },
  inlineCategoryPicker: { borderWidth: 1, borderRadius: 10, padding: previewSpacing.xs, gap: 4, marginBottom: 4 },
  modalActionRow: { flexDirection: 'row', gap: previewSpacing.xs },
  modalActionButton: { flex: 1 },
  confirmationAction: { flex: 1 },
  confirmationDescription: { textAlign: 'center', alignSelf: 'center', maxWidth: 340, lineHeight: 19 },
  confirmationRecord: { width: '100%' },
  confirmationCopy: { gap: 4, borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, padding: previewSpacing.sm },
});
