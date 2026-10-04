import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { MealCategory, PreviewFoodTemplate } from '../state/types';
import { MetricBox, MetricBoxRow } from './AppPatterns';
import { Button } from './Button';
import { QuantityStepper, SegmentedControl } from './Controls';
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
  initialServings = 1,
  onClose,
  onSubmit,
}: {
  template: PreviewFoodTemplate;
  initialServings?: number;
  onClose: () => void;
  onSubmit: (value: { category: MealCategory; servings: number }) => void;
}) {
  const theme = usePreviewTheme();
  const [category, setCategory] = useState<MealCategory>('Breakfast');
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
      compact
      edgeDismiss
      headerDivider={false}
      footerDivider={false}
      onClose={onClose}
      footer={(
        <View style={styles.footer}>
          <Button variant="secondary" size="small" style={styles.footerButton} onPress={onClose}>Cancel</Button>
          <Button size="small" style={styles.footerButton} onPress={() => onSubmit({ category, servings })}>Log Food</Button>
        </View>
      )}
    >
      <View style={styles.foodTop}>
        <FoodThumbnail foodId={template.id} label={template.name} size={82} photoAttached={template.photoAttached} />
        <View style={styles.foodCopy}>
          <PreviewText variant="label" style={styles.foodName}>{template.name}</PreviewText>
          <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.foodDescription}>{template.description || template.serving}</PreviewText>
        </View>
      </View>

      <MetricBoxRow>
        <MetricBox value={nutrition.calories.toLocaleString()} unit="kcal" color={theme.metrics.calories} icon={<previewIcons.calories size={16} color={theme.metrics.calories} />} />
        <MetricBox value={String(nutrition.proteinG)} unit="g" color={theme.metrics.protein} icon={<previewIcons.protein size={16} color={theme.metrics.protein} />} />
        <MetricBox value={String(nutrition.carbsG)} unit="g" color={theme.metrics.carbs} icon={<previewIcons.carbs size={16} color={theme.metrics.carbs} />} />
        <MetricBox value={String(nutrition.fatG)} unit="g" color={theme.metrics.fats} icon={<previewIcons.fats size={16} color={theme.metrics.fats} />} />
      </MetricBoxRow>

      <SegmentedControl<MealCategory>
        accessibilityLabel="Meal category"
        value={category}
        onChange={setCategory}
        compact
        options={MEAL_OPTIONS}
      />

      <QuantityStepper
        valueLabel={servingLabel}
        detail={`${template.serving} per serving`}
        onDecrease={() => changeServings(-0.25)}
        onIncrease={() => changeServings(0.25)}
        canDecrease={servings > 0.25}
        decreaseLabel="Decrease serving"
        increaseLabel="Increase serving"
      />
    </ModalWindowShell>
  );
}

const styles = StyleSheet.create({
  foodTop: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm },
  foodCopy: { flex: 1, minWidth: 0, gap: 2 },
  foodName: { fontSize: 16, lineHeight: 20, fontWeight: '700' },
  foodDescription: { fontSize: 12, lineHeight: 15 },
  footer: { flexDirection: 'row', gap: previewSpacing.xs },
  footerButton: { flex: 1 },
});
