import FoodIconBadge from './FoodIconBadge';
import FoodIconPickerField from './FoodIconPickerField';
import MacroSplitPreview from './MacroSplitPreview';

import styles from './ComposerFoodSummary.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function ComposerFoodSummary({
  form = {},
  kcal = 0,
  foodIconId = '',
  category = '',
  foodIconLabel = 'Food icon',
  onFoodIconChange,
  disabled = false,
  showFoodIconPicker = true,
  macroTitle = 'Macro Split',
  macroSubtitle = '',
  imageLoading = 'eager',
  className = '',
}) {
  const resolvedFoodIconId = foodIconId || form.foodIconId || '';
  const resolvedCategory = category || form.category || '';
  const canPickIcon = showFoodIconPicker && typeof onFoodIconChange === 'function';

  return (
    <div className={joinClassNames(styles.summaryRow, className)}>
      {canPickIcon ? (
        <FoodIconPickerField
          value={resolvedFoodIconId}
          category={resolvedCategory}
          onChange={onFoodIconChange}
          disabled={disabled}
        />
      ) : (
        <FoodIconBadge
          foodIconId={resolvedFoodIconId}
          category={resolvedCategory}
          label={foodIconLabel}
          presentation="bare"
          size="lg"
          className={styles.foodIcon}
          imageLoading={imageLoading}
        />
      )}

      <MacroSplitPreview
        form={form}
        title={macroTitle}
        subtitle={macroSubtitle}
        variant="details"
        kcal={Number(kcal || form.kcal || 0)}
      />
    </div>
  );
}
