import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { MealCategory, PreviewFoodTemplate } from '../state/types';
import { InsetSurface, MetricCell, MetricGrid } from './AppPatterns';
import { Button, CircularActionButton } from './Button';
import { SelectionChips } from './Controls';
import { InlineNutritionMetrics } from './DomainRows';
import { ModalWindowShell } from './Overlays';
import { PreviewText } from './PreviewText';
import { FoodThumbnail } from './Records';

const MEAL_OPTIONS: ReadonlyArray<{ value: MealCategory; label: string }> = [
  { value: 'Breakfast', label: 'Breakfast' },
  { value: 'Lunch', label: 'Lunch' },
  { value: 'Dinner', label: 'Dinner' },
  { value: 'Snack', label: 'Snack' },
];

function scaledMetric(value: number, servings: number) {
  const scaled = value * servings;
  return Number.isInteger(scaled) ? scaled : Math.round(scaled * 10) / 10;
}

function formatServingCount(value: number) {
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(2).replace(/0$/, '');
}

export function FoodLogComposer({
  template,
  initialCategory = 'Lunch',
  initialServings = 1,
  onClose,
  onSubmit,
}: {
  template: PreviewFoodTemplate;
  initialCategory?: MealCategory;
  initialServings?: number;
  onClose: () => void;
  onSubmit: (value: { category: MealCategory; servings: number }) => void;
}) {
  const theme = usePreviewTheme();
  const [category, setCategory] = useState<MealCategory>(initialCategory);
  const [servings, setServings] = useState(Math.max(0.25, initialServings));
  const nutrition = useMemo(() => ({
    calories: scaledMetric(template.calories, servings),
    proteinG: scaledMetric(template.proteinG, servings),
    carbsG: scaledMetric(template.carbsG, servings),
    fatG: scaledMetric(template.fatG, servings),
  }), [servings, template.calories, template.carbsG, template.fatG, template.proteinG]);
  const servingLabel = `${formatServingCount(servings)} ${servings === 1 ? 'serving' : 'servings'}`;

  const changeServings = (delta: number) => {
    setServings((current) => Math.max(0.25, Math.min(12, Math.round((current + delta) * 4) / 4)));
  };

  return (
    <ModalWindowShell
      title="Log Food"
      closeLabel="Close food log"
      maxWidth={520}
      onClose={onClose}
      footer={(
        <View style={styles.footer}>
          <Button variant="secondary" style={styles.footerButton} onPress={onClose}>Cancel</Button>
          <Button style={styles.footerButton} onPress={() => onSubmit({ category, servings })}>Log Food</Button>
        </View>
      )}
    >
      <View style={styles.foodTop}>
        <FoodThumbnail label={template.name} size={82} photoAttached={template.photoAttached} />
        <View style={styles.foodCopy}>
          <PreviewText variant="section">{template.name}</PreviewText>
          <PreviewText variant="detail" tone="muted" numberOfLines={2}>{template.description || template.serving}</PreviewText>
          <InlineNutritionMetrics
            calories={nutrition.calories}
            proteinG={nutrition.proteinG}
            carbsG={nutrition.carbsG}
            fatG={nutrition.fatG}
          />
        </View>
      </View>

      <View style={styles.section}>
        <PreviewText variant="label">Meal</PreviewText>
        <SelectionChips values={MEAL_OPTIONS} selected={category} onChange={setCategory} />
      </View>

      <View style={styles.section}>
        <PreviewText variant="label">Serving</PreviewText>
        <InsetSurface style={styles.stepper}>
          <CircularActionButton
            label="Decrease serving"
            tone="neutral"
            size={40}
            onPress={() => changeServings(-0.25)}
            disabled={servings <= 0.25}
            icon={<previewIcons.remove size={20} color={theme.colors.neutralIcon} strokeWidth={2.4} />}
          />
          <View style={styles.stepperCopy}>
            <PreviewText variant="section" style={styles.servingValue}>{servingLabel}</PreviewText>
            <PreviewText variant="caption" tone="muted">{template.serving} per serving</PreviewText>
          </View>
          <CircularActionButton
            label="Increase serving"
            tone="neutral"
            size={40}
            onPress={() => changeServings(0.25)}
            icon={<previewIcons.add size={20} color={theme.colors.neutralIcon} strokeWidth={2.4} />}
          />
        </InsetSurface>
      </View>

      <InsetSurface style={styles.nutritionPanel}>
        <MetricGrid>
          <MetricCell label="Calories" value={`${nutrition.calories.toLocaleString()} kcal`} icon={<previewIcons.calories size={18} color={theme.metrics.calories} />} />
          <MetricCell label="Protein" value={`${nutrition.proteinG} g`} icon={<previewIcons.protein size={18} color={theme.metrics.protein} />} />
          <MetricCell label="Carbs" value={`${nutrition.carbsG} g`} icon={<previewIcons.carbs size={18} color={theme.metrics.carbs} />} />
          <MetricCell label="Fats" value={`${nutrition.fatG} g`} icon={<previewIcons.fats size={18} color={theme.metrics.fats} />} />
        </MetricGrid>
      </InsetSurface>
    </ModalWindowShell>
  );
}

const styles = StyleSheet.create({
  foodTop: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm },
  foodCopy: { flex: 1, minWidth: 0, gap: 2 },
  section: { gap: previewSpacing.xs },
  stepper: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: previewSpacing.xs, paddingHorizontal: previewSpacing.xs, paddingVertical: previewSpacing.xs },
  stepperCopy: { flex: 1, minWidth: 0, alignItems: 'center', gap: 1 },
  servingValue: { fontSize: 18, lineHeight: 22, textAlign: 'center' },
  nutritionPanel: { padding: previewSpacing.xs },
  footer: { flexDirection: 'row', gap: previewSpacing.xs },
  footerButton: { flex: 1 },
});
