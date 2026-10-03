import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { previewIcons } from '../foundation/icons';
import { previewRadii, previewSpacing } from '../foundation/tokens';
import { usePreviewTheme } from '../foundation/PreviewThemeContext';
import type { MealCategory, PreviewFoodTemplate } from '../state/types';
import { InsetSurface, MetricPill, MetricPillRow } from './AppPatterns';
import { Button, CircularActionButton } from './Button';
import { SegmentedControl } from './Controls';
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
        <FoodThumbnail label={template.name} size={82} photoAttached={template.photoAttached} />
        <View style={styles.foodCopy}>
          <PreviewText variant="label" style={styles.foodName}>{template.name}</PreviewText>
          <PreviewText variant="caption" tone="muted" numberOfLines={1} style={styles.foodDescription}>{template.description || template.serving}</PreviewText>
          <MetricPillRow>
            <MetricPill color={theme.metrics.calories} value={`${nutrition.calories.toLocaleString()} kcal`} icon={<previewIcons.calories size={13} color={theme.metrics.calories} />} />
            <MetricPill color={theme.metrics.protein} value={`${nutrition.proteinG} g`} icon={<previewIcons.protein size={13} color={theme.metrics.protein} />} />
            <MetricPill color={theme.metrics.carbs} value={`${nutrition.carbsG} g`} icon={<previewIcons.carbs size={13} color={theme.metrics.carbs} />} />
            <MetricPill color={theme.metrics.fats} value={`${nutrition.fatG} g`} icon={<previewIcons.fats size={13} color={theme.metrics.fats} />} />
          </MetricPillRow>
        </View>
      </View>

      <SegmentedControl<MealCategory>
        accessibilityLabel="Meal category"
        value={category}
        onChange={setCategory}
        compact
        options={MEAL_OPTIONS}
      />

      <InsetSurface style={styles.stepper}>
        <CircularActionButton
          label="Decrease serving"
          tone="neutral"
          size={36}
          onPress={() => changeServings(-0.25)}
          disabled={servings <= 0.25}
          icon={<previewIcons.remove size={18} color={theme.colors.neutralIcon} strokeWidth={2.4} />}
        />
        <View style={styles.stepperCopy}>
          <PreviewText variant="label" style={styles.servingValue}>{servingLabel}</PreviewText>
          <PreviewText variant="caption" tone="muted" style={styles.servingDetail}>{template.serving} per serving</PreviewText>
        </View>
        <CircularActionButton
          label="Increase serving"
          tone="neutral"
          size={36}
          onPress={() => changeServings(0.25)}
          icon={<previewIcons.add size={18} color={theme.colors.neutralIcon} strokeWidth={2.4} />}
        />
      </InsetSurface>
    </ModalWindowShell>
  );
}

const styles = StyleSheet.create({
  foodTop: { flexDirection: 'row', alignItems: 'center', gap: previewSpacing.sm },
  foodCopy: { flex: 1, minWidth: 0, gap: 2 },
  foodName: { fontSize: 16, lineHeight: 20, fontWeight: '700' },
  foodDescription: { fontSize: 12, lineHeight: 15 },
  stepper: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: previewSpacing.xs,
    paddingHorizontal: previewSpacing.xs,
    paddingVertical: previewSpacing.xs,
    borderRadius: previewRadii.pill,
  },
  stepperCopy: { flex: 1, minWidth: 0, alignItems: 'center', gap: 0 },
  servingValue: { fontSize: 15, lineHeight: 19, textAlign: 'center' },
  servingDetail: { fontSize: 11, lineHeight: 14, textAlign: 'center' },
  footer: { flexDirection: 'row', gap: previewSpacing.xs },
  footerButton: { flex: 1 },
});
