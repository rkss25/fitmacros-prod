import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import { usePreviewState } from '../state/PreviewStateProvider';
import type { MealCategory, PreviewAssistedFoodDraft, PreviewFoodDetailsContext } from '../state/types';
import { Button, CircularActionButton } from './Button';
import { SearchField, SwitchControl } from './Controls';
import { FoodEntryRow, InlineNutritionMetrics } from './DomainRows';
import {
  buildFoodFullDetails,
  FoodDetailsPanel,
  FoodModalSummary,
  FoodNutritionBoxes,
  formatFoodLoggedTimestamp,
  formatFoodPerServing,
  formatLoggedFoodServing,
  resolveFoodPerServingLabel,
} from './FoodModalContent';
import { FormControl } from './FormControl';
import { MealCategoryPicker } from './FoodWorkspace';
import { AnchoredPopover, ModalComposerShell } from './Overlays';
import { PreviewText } from './PreviewText';
import { FoodThumbnail, RecordList, RecordSection } from './Records';

export function PreviewFoodDetailsOverlay({
  logId,
  templateId,
  context,
}: {
  logId?: string;
  templateId?: string;
  context: PreviewFoodDetailsContext;
}) {
  const { state, dispatch } = usePreviewState();
  const log = logId ? state.foodLogs.find((item) => item.id === logId) : undefined;
  const template = state.foodTemplates.find((item) => item.id === (templateId || log?.templateId));
  const food = log || template;
  if (!food) return null;

  const close = () => dispatch({ type: 'SET_OVERLAY', overlay: null });
  const name = food.name;
  const description = food.description || template?.description || 'Food';
  const perServing = resolveFoodPerServingLabel(log?.serving, template?.serving, log?.servings || 1);
  const servingSummary = log
    ? formatLoggedFoodServing(perServing, log.servings || 1)
    : formatFoodPerServing(perServing);
  const details = food.details?.trim() || template?.details?.trim() || buildFoodFullDetails({
    name,
    description,
    servingSummary,
    nutrition: food,
  });
  const contextText = !log && context === 'auto-log' && template?.autoLogOccurrences.length
    ? `Auto-Log · ${template.autoLogOccurrences.map((item) => `${item.category} ${item.time}`).join(' · ')}`
    : !log && context === 'manage'
      ? (template?.enabled ? 'Template · Enabled' : 'Template · Disabled')
      : undefined;

  return (
    <ModalComposerShell
      variant="details"
      title=""
      showCloseButton={false}
      showHandle
      closeLabel="Close food details"
      maxWidth={520}
      compact
      headerDivider={false}
      footerDivider={false}
      contentGap={previewSpacing.sm}
      preserveTopOnResize
      contentScrollEnabled={false}
      onClose={close}
    >
      <FoodModalSummary
        foodId={log?.templateId || template?.id}
        name={name}
        description={description}
        photoAttached={Boolean(food.photoAttached || template?.photoAttached)}
        imageUri={food.photoUri || template?.photoUri}
        photoKind={food.photoKind || template?.photoKind}
        barcode={food.barcode || template?.barcode}
        servingText={servingSummary}
        timestampText={log ? formatFoodLoggedTimestamp(log.timestamp) : undefined}
        contextText={contextText ? <PreviewText variant="caption" tone="muted" numberOfLines={1}>{contextText}</PreviewText> : undefined}
      />
      <FoodNutritionBoxes nutrition={food} />
      <FoodDetailsPanel details={details} />
    </ModalComposerShell>
  );
}

export function PreviewAdjustmentAddFoodOverlay({ date }: { date: string }) {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const [query, setQuery] = useState('');
  const visible = state.foodTemplates
    .filter((item) => item.source === 'template')
    .filter((item) => item.name.toLowerCase().includes(query.trim().toLowerCase()));
  const logs = state.foodLogs.filter((item) => item.timestamp.startsWith(date));
  const totals = logs.reduce(
    (sum, item) => ({
      calories: sum.calories + item.calories,
      protein: sum.protein + item.proteinG,
      carbs: sum.carbs + item.carbsG,
      fats: sum.fats + item.fatG,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 },
  );
  const Increase = previewIcons.increase;

  return (
    <ModalComposerShell
      title={`Add food · ${formatDate(date)}`}
      onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}
    >
      <InlineNutritionMetrics
        calories={totals.calories}
        proteinG={totals.protein}
        carbsG={totals.carbs}
        fatG={totals.fats}
        style={styles.modalNutritionSummary}
      />
      <SearchField value={query} onChangeText={setQuery} placeholder="Search your food library" />
      <RecordSection
        title="Available Foods"
        icon={<previewIcons.mealLog size={18} color={theme.accent.foreground} />}
        count={visible.length}
      >
        <RecordList
          items={visible}
          keyExtractor={(food) => food.id}
          resetKey={query}
          emptyText="No foods match this search."
          renderItem={(food) => (
            <FoodEntryRow
              food={food}
              trailing={(
                <CircularActionButton
                  label={`Add ${food.name}`}
                  tone="accent"
                  size={30}
                  onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'log-food', templateId: food.id, date } })}
                  icon={<Increase size={17} color="#FFFFFF" strokeWidth={2.3} />}
                />
              )}
            />
          )}
        />
      </RecordSection>
    </ModalComposerShell>
  );
}

export function PreviewManualFoodOverlay({
  source,
  templateId,
  draft,
}: {
  source: 'manual' | 'photo' | 'barcode' | 'voice';
  templateId?: string;
  draft?: PreviewAssistedFoodDraft;
}) {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const existing = templateId ? state.foodTemplates.find((item) => item.id === templateId) : undefined;
  const preset = useMemo(() => {
    if (existing) return existing;
    if (draft) return draft;
    return {
      name: '',
      description: '',
      details: '',
      serving: '1 serving',
      calories: 0,
      proteinG: 0,
      carbsG: 0,
      fatG: 0,
      photoAttached: false,
    };
  }, [draft, existing, source]);
  const [name, setName] = useState(preset.name);
  const [description, setDescription] = useState(preset.description);
  const [serving, setServing] = useState(preset.serving);
  const [photoAttached, setPhotoAttached] = useState(Boolean(existing?.photoAttached || preset.photoAttached || source === 'photo' || source === 'barcode'));
  const [photoUri] = useState(existing?.photoUri || draft?.photoUri);
  const [photoKind] = useState(existing?.photoKind || draft?.photoKind);
  const [barcode] = useState(existing?.barcode || draft?.barcode);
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
    photoUri,
    photoKind,
    barcode,
    serving,
    calories: Number(calories) || 0,
    proteinG: Number(protein) || 0,
    carbsG: Number(carbs) || 0,
    fatG: Number(fat) || 0,
    category,
    saveAsTemplate,
  });

  return (
    <ModalComposerShell
      title={sourceLabel}
      onClose={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}
      footer={existing ? (
        <Button
          fullWidth
          onPress={() => dispatch({
            type: 'UPDATE_TEMPLATE',
            templateId: existing.id,
            patch: {
              name,
              description,
              details,
              photoAttached,
              photoUri,
              photoKind,
              barcode,
              serving,
              calories: Number(calories) || 0,
              proteinG: Number(protein) || 0,
              carbsG: Number(carbs) || 0,
              fatG: Number(fat) || 0,
            },
          })}
        >
          Update Food
        </Button>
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
          <FoodThumbnail
            label={name || (source === 'barcode' ? 'Barcode Product' : 'Food')}
            size={88}
            placeholder={!photoAttached}
            photoAttached={photoAttached}
            imageUri={photoUri}
            photoKind={photoKind}
            barcode={barcode}
          />
          <View style={[styles.photoBadge, { backgroundColor: theme.colors.surfaceRaised }]}>
            <previewIcons.photo size={14} color={theme.accent.foreground} />
          </View>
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
          <View style={styles.switchCopy}>
            <PreviewText variant="label">Save as Template</PreviewText>
            <PreviewText variant="caption" tone="muted">Save this food for quick logging later.</PreviewText>
          </View>
          <SwitchControl label="Save as Template" value={saveAsTemplate} onValueChange={setSaveAsTemplate} />
        </View>
      ) : null}
      {source !== 'manual' && !existing ? (
        <PreviewText variant="caption" tone="muted">Review the identified food details before logging or saving the food.</PreviewText>
      ) : null}
    </ModalComposerShell>
  );
}

function NutritionEditCell({
  label,
  suffix,
  value,
  onChange,
  color,
}: {
  label: string;
  suffix: string;
  value: string;
  onChange: (value: string) => void;
  color: string;
}) {
  return (
    <View style={styles.nutritionEditCell}>
      <FormControl accessibilityLabel={label} value={value} onChangeText={onChange} keyboardType="decimal-pad" style={styles.nutritionInput} />
      <PreviewText variant="caption" style={{ color }}>{label}</PreviewText>
      <PreviewText variant="caption" tone="muted">{suffix}</PreviewText>
    </View>
  );
}

export function PreviewManageFoodMenuOverlay({ templateId }: { templateId: string }) {
  const theme = usePreviewTheme();
  const { state, dispatch } = usePreviewState();
  const template = state.foodTemplates.find((item) => item.id === templateId);
  if (!template) return null;

  const manageable = state.foodTemplates.filter((item) => item.source !== 'system');
  const rowIndex = Math.max(0, manageable.findIndex((item) => item.id === templateId));
  const anchorTop = Math.min(420, 165 + rowIndex * 46);

  return (
    <AnchoredPopover top={anchorTop} onDismiss={() => dispatch({ type: 'SET_OVERLAY', overlay: null })}>
      <MenuAction
        icon={previewIcons.edit}
        label="Edit"
        color={theme.accent.foreground}
        onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'manual-food', source: 'manual', templateId } })}
      />
      <MenuAction
        icon={previewIcons.status}
        label={template.enabled ? 'Disable' : 'Enable'}
        color={theme.accent.foreground}
        onPress={() => dispatch({ type: 'TOGGLE_TEMPLATE', templateId })}
      />
      <MenuAction
        icon={previewIcons.delete}
        label="Delete"
        color={theme.status.error}
        onPress={() => dispatch({ type: 'SET_OVERLAY', overlay: { type: 'confirm', subject: template.name, action: 'delete-template', templateId } })}
      />
    </AnchoredPopover>
  );
}

function MenuAction({
  icon: Icon,
  label,
  color,
  onPress,
}: {
  icon: typeof previewIcons.edit;
  label: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="menuitem"
      onPress={onPress}
      style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.66 }]}
    >
      <Icon size={18} color={color} />
      <PreviewText variant="label" style={{ color }}>{label}</PreviewText>
    </Pressable>
  );
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

const styles = StyleSheet.create({
  menuRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs, paddingHorizontal: previewSpacing.xs },
  manualTop: { flexDirection: 'row', gap: previewSpacing.sm, alignItems: 'flex-start' },
  manualTopCopy: { flex: 1, gap: previewSpacing.xs },
  manualPhoto: { position: 'relative' },
  photoBadge: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(120,128,123,0.22)',
  },
  nutritionEditor: { borderWidth: 1, borderRadius: 10, padding: previewSpacing.xs, gap: 5 },
  nutritionEditorRow: { flexDirection: 'row', gap: 4 },
  nutritionEditCell: { flex: 1, minWidth: 62, alignItems: 'center', gap: 0 },
  nutritionInput: { minHeight: 34, width: '100%', paddingHorizontal: 2, textAlign: 'center', fontWeight: '700' },
  switchRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: previewSpacing.sm,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: previewSpacing.xs,
  },
  switchCopy: { flex: 1 },
  categoryFooter: { gap: previewSpacing.xs },
  modalNutritionSummary: { paddingHorizontal: 2, paddingVertical: previewSpacing.xs },
});
