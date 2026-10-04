import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { previewSpacing } from '../foundation/tokens';
import type { MealCategory, PreviewFoodTemplate } from '../state/types';
import { Button } from './Button';
import { QuantityStepper, SegmentedControl } from './Controls';
import { FoodModalSummary, FoodNutritionBoxes, formatFoodPerServing, formatFoodServingQuantity } from './FoodModalContent';
import { ModalComposerShell } from './Overlays';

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
  const [category, setCategory] = useState<MealCategory>('Breakfast');
  const [servings, setServings] = useState(Math.max(0.25, initialServings));
  const nutrition = useMemo(() => ({
    calories: scaledMetric(template.calories, servings),
    proteinG: scaledMetric(template.proteinG, servings),
    carbsG: scaledMetric(template.carbsG, servings),
    fatG: scaledMetric(template.fatG, servings),
  }), [servings, template.calories, template.carbsG, template.fatG, template.proteinG]);
  const servingLabel = formatFoodServingQuantity(servings);

  const changeServings = (delta: number) => {
    setServings((current) => Math.max(0.25, Math.min(12, Math.round((current + delta) * 4) / 4)));
  };

  return (
    <ModalComposerShell
      title=""
      showCloseButton={false}
      showHandle
      closeLabel="Close food log"
      maxWidth={520}
      compact
      headerDivider={false}
      footerDivider={false}
      contentGap={previewSpacing.sm}
      onClose={onClose}
      footer={(
        <View style={styles.footer}>
          <Button variant="secondary" size="small" style={styles.footerButton} onPress={onClose}>Cancel</Button>
          <Button size="small" style={styles.footerButton} onPress={() => onSubmit({ category, servings })}>Log</Button>
        </View>
      )}
    >
      <FoodModalSummary
        foodId={template.id}
        name={template.name}
        description={template.description || template.serving}
        photoAttached={template.photoAttached}
        servingText={formatFoodPerServing(template.serving)}
      />

      <FoodNutritionBoxes nutrition={nutrition} />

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
    </ModalComposerShell>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', gap: previewSpacing.xs },
  footerButton: { flex: 1 },
});
