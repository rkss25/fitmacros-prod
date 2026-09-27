import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import type { MealCategory } from '../state/types';
import { AnchoredPopover, BottomSheetShell, CameraCaptureShell, ComposerLayout } from './Overlays';
import { PreviewText } from './PreviewText';
import { Button, IconButton, CircularActionButton } from './Button';
import { FormControl } from './FormControl';
import { FoodThumbnail, RecordRowShell } from './Records';
import { SearchField, SelectionChips, SwitchControl } from './Controls';
import { AutoLogComposer, MealCategoryPicker, MEAL_CATEGORY_OPTIONS } from './FoodWorkspace';
import { EditScenarioComposer } from './Simulator';
import { MetricRing } from './Analytics';

const CATEGORIES = MEAL_CATEGORY_OPTIONS;

export function PreviewOverlayHost() {
  const { state, dispatch } = usePreviewState();
  const overlay = state.overlay;
  if (!overlay) return null;

  if (overlay.type === 'camera') {
    return <CameraCaptureShell mode={overlay.mode} onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })} onComplete={() => { dispatch({ type: 'INCREMENT_ASSISTED_USAGE', kind: overlay.mode }); dispatch({ type: 'SET_OVERLAY', overlay: { type: 'manual-food', source: overlay.mode } }); }} />;
  }
  if (overlay.type === 'food-category') return <FoodCategoryPopover templateId={overlay.templateId} />;
  if (overlay.type === 'food-details') return <FoodDetailsSheet logId={overlay.logId} />;
  if (overlay.type === 'history-day') return <HistoryDayDetailsSheet date={overlay.date} />;
  if (overlay.type === 'adjustment-add-food') return <AdjustmentAddFoodSheet date={overlay.date} />;
  if (overlay.type === 'weight-checkin') return <WeightCheckInSheet />;
  if (overlay.type === 'date-picker') return <DatePickerSheet context={overlay.context} />;
  if (overlay.type === 'date-range') return <DateRangeSheet context={overlay.context} />;
  if (overlay.type === 'manual-food') return <ManualFoodComposer source={overlay.source} templateId={overlay.templateId} />;
  if (overlay.type === 'voice') return <VoiceCapture />;
  if (overlay.type === 'auto-log') {
    const template = state.foodTemplates.find((item) => item.id === overlay.templateId);
    if (!template) return null;
    return <AutoLogComposer template={template} nextOccurrenceId={`preview-occ-${state.nextId}`} onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })} onSave={({ occurrences, startDate, endDate, days }) => dispatch({ type: 'SAVE_AUTO_LOG', templateId: template.id, enabled: true, occurrences, startDate, endDate, days })} />;
  }
  if (overlay.type === 'manage-menu') return <ManageMenu templateId={overlay.templateId} />;
  if (overlay.type === 'edit-scenario') return <EditScenarioComposer scenario={state.simulator} onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })} onReset={() => { dispatch({ type: 'SET_OVERLAY', overlay: null }); dispatch({ type: 'SET_TOAST', message: 'Scenario reset to current values.', tone: 'info' }); }} onApply={(next) => { (Object.keys(next) as Array<keyof typeof next>).forEach((key) => dispatch({ type: 'UPDATE_SIMULATOR', key, value: next[key] })); dispatch({ type: 'SET_OVERLAY', overlay: null }); dispatch({ type: 'SET_TOAST', message: 'Simulation updated.' }); }} />;
  if (overlay.type === 'confirm') return <ConfirmationOverlay subject={overlay.subject} action={overlay.action} templateId={overlay.templateId} />;
  return null;
}


function FoodDetailsSheet({ logId }: { logId: string }) {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const log = state.foodLogs.find((item) => item.id === logId);
  const template = log ? state.foodTemplates.find((item) => item.id === log.templateId) : undefined;
  if (!log) return null;
  return (
    <BottomSheetShell title="" height="medium" onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}>
      <View style={styles.foodDetailTop}>
        <FoodThumbnail label={log.name} size={76} />
        <View style={styles.foodDetailCopy}>
          <PreviewText variant="section">{log.name}</PreviewText>
          <PreviewText variant="caption" tone="muted">{template?.description || 'Logged food'}</PreviewText>
        </View>
      </View>
      <View style={styles.metricSummaryRow}>
        <MetricSummary label="Calories" value={`${log.calories}`} color={theme.metrics.calories} />
        <MetricSummary label="Protein" value={`${log.proteinG}g`} color={theme.metrics.protein} />
        <MetricSummary label="Carbs" value={`${log.carbsG}g`} color={theme.metrics.carbs} />
        <MetricSummary label="Fat" value={`${log.fatG}g`} color={theme.metrics.fats} />
      </View>
      <DetailLine label="Serving" value={template?.serving || '1 serving'} />
      <DetailLine label="Logged as" value={log.category} />
      <DetailLine label="Logged at" value={formatDateTime(log.timestamp)} />
    </BottomSheetShell>
  );
}

function HistoryDayDetailsSheet({ date }: { date: string }) {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const logs = state.foodLogs.filter((item) => item.timestamp.startsWith(date)).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const displayLogs = logs.length ? logs : state.foodLogs.slice(0, 4).map((item, index) => ({ ...item, id: `${date}-sample-${index}`, timestamp: `${date}T${String(12 + index).padStart(2, '0')}:15:00.000Z` }));
  const totals = displayLogs.reduce((sum, item) => ({ calories: sum.calories + item.calories, protein: sum.protein + item.proteinG, carbs: sum.carbs + item.carbsG, fats: sum.fats + item.fatG }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
  return (
    <BottomSheetShell
      title={formatDate(date)}
      height="large"
      onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}
      footer={<Button fullWidth onPress={() => { dispatch({ type: 'SET_ADJUSTMENT_DATE', date }); dispatch({ type: 'SET_HISTORY_MODE', mode: 'adjustment' }); }}>Adjustment</Button>}
    >
      <View style={styles.metricSummaryRow}>
        <MetricSummary label="Calories" value={totals.calories.toLocaleString()} color={theme.metrics.calories} />
        <MetricSummary label="Protein" value={`${totals.protein}g`} color={theme.metrics.protein} />
        <MetricSummary label="Carbs" value={`${totals.carbs}g`} color={theme.metrics.carbs} />
        <MetricSummary label="Fat" value={`${totals.fats}g`} color={theme.metrics.fats} />
      </View>
      <View style={styles.sheetSectionHeader}>
        <previewIcons.eaten size={18} color={theme.accent.foreground} />
        <PreviewText variant="section" style={{ flex: 1 }}>Foods logged</PreviewText>
        <PreviewText variant="caption" tone="accent">{displayLogs.length}</PreviewText>
      </View>
      {displayLogs.map((log) => (
        <RecordRowShell
          key={log.id}
          leading={<FoodThumbnail label={log.name} />}
          title={log.name}
          detail={`${formatTime(log.timestamp)} · ${log.category}`}
          metadata={<PreviewText variant="caption" tone="muted">{log.calories} kcal · P {log.proteinG}g · C {log.carbsG}g · F {log.fatG}g</PreviewText>}
        />
      ))}
    </BottomSheetShell>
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
    <BottomSheetShell title={formatDate(date)} height="large" onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}>
      <View style={styles.metricSummaryRow}>
        <MetricSummary label="Calories" value={totals.calories.toLocaleString()} color={theme.metrics.calories} />
        <MetricSummary label="Protein" value={`${totals.protein}g`} color={theme.metrics.protein} />
        <MetricSummary label="Carbs" value={`${totals.carbs}g`} color={theme.metrics.carbs} />
        <MetricSummary label="Fat" value={`${totals.fats}g`} color={theme.metrics.fats} />
      </View>
      <SearchField value={query} onChangeText={setQuery} placeholder="Search your food library" />
      <View style={styles.sheetSectionHeader}>
        <previewIcons.eaten size={18} color={theme.accent.foreground} />
        <PreviewText variant="section" style={{ flex: 1 }}>Available Foods</PreviewText>
        <PreviewText variant="caption" tone="accent">{visible.length}</PreviewText>
      </View>
      {visible.map((food) => (
        <View key={food.id}>
          <RecordRowShell
            leading={<FoodThumbnail label={food.name} />}
            title={food.name}
            detail={`${food.serving} · ${food.calories} kcal`}
            metadata={<PreviewText variant="caption" tone="muted">{`P ${food.proteinG}g · C ${food.carbsG}g · F ${food.fatG}g`}</PreviewText>}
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
      ))}
    </BottomSheetShell>
  );
}

function DatePickerSheet({ context }: { context: 'home' | 'adjustment' }) {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const dates = ['2026-09-23', '2026-09-24', '2026-09-25', '2026-09-26', '2026-09-27'];
  const selected = context === 'home' ? state.homeDate : state.adjustmentDate;
  const choose = (date: string) => {
    dispatch(context === 'home' ? { type: 'SET_HOME_DATE', date } : { type: 'SET_ADJUSTMENT_DATE', date });
    dispatch({ type: 'SET_OVERLAY', overlay: null });
  };
  return (
    <BottomSheetShell title="Choose date" height="compact" onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}>
      <PreviewText variant="caption" tone="muted">Future dates are unavailable.</PreviewText>
      <View style={styles.dateChoiceGrid}>
        {dates.map((date) => {
          const active = date === selected;
          return (
            <Pressable
              key={date}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => choose(date)}
              style={({ pressed }) => [styles.dateChoice, { backgroundColor: active ? theme.accent.surface : theme.colors.surfaceSoft, borderColor: active ? theme.accent.foreground : theme.colors.border }, pressed && { opacity: 0.72 }]}
            >
              <PreviewText variant="label" style={{ color: active ? theme.accent.foreground : theme.colors.text }}>{formatDate(date)}</PreviewText>
            </Pressable>
          );
        })}
      </View>
    </BottomSheetShell>
  );
}

function DateRangeSheet({ context }: { context: 'history' | 'insights' }) {
  const { state, dispatch } = usePreviewState();
  const existing = context === 'history' ? state.historyCustomRange : state.insightsCustomRange;
  const [start, setStart] = useState(existing.start);
  const [end, setEnd] = useState(existing.end);
  const invalid = !/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end) || start > end || end > '2026-09-27';
  const save = () => {
    if (invalid) return;
    dispatch(context === 'history'
      ? { type: 'SET_HISTORY_RANGE', range: 'custom', customRange: { start, end } }
      : { type: 'SET_INSIGHTS_RANGE', range: 'custom', customRange: { start, end } });
    dispatch({ type: 'SET_OVERLAY', overlay: null });
  };
  return (
    <BottomSheetShell
      title="Custom Range"
      height="compact"
      onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}
      footer={<Button fullWidth disabled={invalid} onPress={save}>Apply range</Button>}
    >
      <View style={styles.formGrid}>
        <View style={styles.numberField}><FormControl label="Start date" value={start} onChangeText={setStart} placeholder="YYYY-MM-DD" /></View>
        <View style={styles.numberField}><FormControl label="End date" value={end} onChangeText={setEnd} placeholder="YYYY-MM-DD" /></View>
      </View>
      <PreviewText variant="caption" tone={invalid ? 'danger' : 'muted'}>{invalid ? 'Use a valid range ending on or before Sep 27, 2026.' : 'The selected range will drive the complete page.'}</PreviewText>
    </BottomSheetShell>
  );
}

function WeightCheckInSheet() {
  const { state, dispatch } = usePreviewState();
  const [weight, setWeight] = useState(String(state.profile.currentWeightKg));
  return (
    <BottomSheetShell title="Weight Check-In" height="compact" onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}>
      <PreviewText variant="caption" tone="muted">Record a timestamped weight check-in.</PreviewText>
      <FormControl label="Weight (kg)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
      <Button fullWidth onPress={() => { const value = Number(weight); if (Number.isFinite(value) && value > 0) { dispatch({ type: 'ADD_WEIGHT_CHECKIN', weightKg: value }); dispatch({ type: 'SET_OVERLAY', overlay: null }); } }}>Save Check-In</Button>
    </BottomSheetShell>
  );
}

function MetricSummary({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.metricSummary}>
      <PreviewText variant="label" style={{ color }}>{value}</PreviewText>
      <PreviewText variant="caption" tone="muted">{label}</PreviewText>
    </View>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return <View style={styles.detailLine}><PreviewText variant="caption" tone="muted">{label}</PreviewText><PreviewText variant="label">{value}</PreviewText></View>;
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
    if (source === 'photo') return { name: 'Chicken & Rice Bowl', description: 'Grilled chicken, brown rice and broccoli', serving: '1 bowl', calories: 520, proteinG: 42, carbsG: 55, fatG: 14 };
    if (source === 'barcode') return { name: 'Protein Yogurt', description: 'High-protein vanilla yogurt', serving: '1 cup', calories: 160, proteinG: 20, carbsG: 12, fatG: 3 };
    if (source === 'voice') return { name: 'Turkey Sandwich', description: 'Turkey, lettuce and tomato on whole-grain bread', serving: '1 sandwich', calories: 430, proteinG: 30, carbsG: 46, fatG: 12 };
    return { name: '', description: '', serving: '1 serving', calories: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  }, [existing, source]);
  const [name, setName] = useState(preset.name);
  const [description, setDescription] = useState(preset.description);
  const [serving] = useState(preset.serving);
  const [calories, setCalories] = useState(String(preset.calories));
  const [protein, setProtein] = useState(String(preset.proteinG));
  const [carbs, setCarbs] = useState(String(preset.carbsG));
  const [fat, setFat] = useState(String(preset.fatG));
  const [details, setDetails] = useState('');
  const [saveAsTemplate, setSaveAsTemplate] = useState(true);
  const [chooseCategory, setChooseCategory] = useState(false);
  const sourceLabel = existing ? 'Edit Food' : 'Add Food';
  const saveNew = (category: MealCategory) => dispatch({
    type: 'SAVE_MANUAL_FOOD',
    name,
    description,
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
        <Button fullWidth onPress={() => dispatch({ type: 'UPDATE_TEMPLATE', templateId: existing.id, patch: { name, description, serving, calories: Number(calories) || 0, proteinG: Number(protein) || 0, carbsG: Number(carbs) || 0, fatG: Number(fat) || 0 } })}>Update Food</Button>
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
          onPress={() => dispatch({ type: 'SET_TOAST', message: 'Photo source chooser simulated.', tone: 'info' })}
          style={styles.manualPhoto}
        >
          <FoodThumbnail label={name || (source === 'barcode' ? 'Protein Yogurt' : 'Food')} size={88} />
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
      <FormControl value={value} onChangeText={onChange} keyboardType="decimal-pad" style={styles.nutritionInput} />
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
    <BottomSheetShell title="Log Food with Voice" height="medium" onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}>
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
    </BottomSheetShell>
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

function ConfirmationOverlay({ subject, action, templateId }: { subject: string; action: 'delete-template' | 'delete-account'; templateId?: string }) {
  const { dispatch } = usePreviewState();
  const confirm = () => {
    if (action === 'delete-template' && templateId) dispatch({ type: 'DELETE_TEMPLATE', templateId });
    else {
      dispatch({ type: 'SET_OVERLAY', overlay: null });
      dispatch({ type: 'SET_TOAST', message: 'Account deletion was simulated. No production account was changed.', tone: 'info' });
    }
  };
  return (
    <BottomSheetShell title={action === 'delete-template' ? 'Delete template?' : 'Delete account?'} height="compact" onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}>
      <PreviewText>Confirm destructive Preview action for {subject}. Please review this action before continuing.</PreviewText>
      <Button variant="destructive" onPress={confirm}>Confirm</Button>
      <Button variant="secondary" onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}>Cancel</Button>
    </BottomSheetShell>
  );
}

const styles = StyleSheet.create({
  menuRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs, paddingHorizontal: previewSpacing.xs },
  categoryDot: { width: 8, height: 8, borderRadius: 4 },
  manualTop: { flexDirection: 'row', gap: previewSpacing.sm, alignItems: 'flex-start' },
  manualTopCopy: { flex: 1, gap: previewSpacing.xs },
  manualPhoto: { position: 'relative' },
  photoBadge: { position: 'absolute', right: -3, bottom: -3, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(120,128,123,0.22)' },
  formGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: previewSpacing.sm },
  numberField: { minWidth: 120, flex: 1 },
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
  dateChoiceGrid: { gap: previewSpacing.xs },
  dateChoice: { minHeight: 44, borderWidth: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: previewSpacing.sm },
  foodDetailTop: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.md },
  foodDetailCopy: { flex: 1, gap: 2 },
  metricSummaryRow: { flexDirection: 'row', gap: previewSpacing.xs, justifyContent: 'space-between' },
  metricSummary: { flex: 1, minWidth: 62, alignItems: 'center', gap: 2, paddingVertical: previewSpacing.xs },
  detailLine: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: previewSpacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(128,128,128,0.24)' },
  sheetSectionHeader: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs, paddingTop: previewSpacing.xs },
  inlineCategoryPicker: { borderWidth: 1, borderRadius: 10, padding: previewSpacing.xs, gap: 4, marginBottom: 4 },
});
