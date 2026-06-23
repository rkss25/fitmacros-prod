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
  foodImage = null,
  category = '',
  foodIconLabel = 'Food icon',
  onFoodIconChange,
  onFoodImageChange,
  onFoodImageError,
  disabled = false,
  showFoodIconPicker = true,
  macroTitle = 'Macro Split',
  macroSubtitle = '',
  imageLoading = 'eager',
  className = '',
  onBeforeFoodImagePhotoAction,
}) {
  const resolvedFoodIconId = foodIconId || form.foodIconId || '';
  const resolvedFoodImage = foodImage || form.foodImage || null;
  const resolvedCategory = category || form.category || '';
  const canPickIcon = showFoodIconPicker && typeof onFoodIconChange === 'function';

  return (
    <div className={joinClassNames(styles.summaryRow, className)}>
      {canPickIcon ? (
        <FoodIconPickerField
          value={resolvedFoodIconId}
          foodImage={resolvedFoodImage}
          category={resolvedCategory}
          onChange={onFoodIconChange}
          onFoodImageChange={onFoodImageChange}
          onFoodImageError={onFoodImageError}
          disabled={disabled}
          onBeforePhotoAction={onBeforeFoodImagePhotoAction}
        />
      ) : (
        <FoodIconBadge
          foodIconId={resolvedFoodIconId}
          foodImage={resolvedFoodImage}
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
