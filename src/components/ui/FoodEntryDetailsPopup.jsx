import { useState } from 'react';

import { formatNumber, formatValueWithUnit } from '../../lib/utils/format';
import BottomComposer from './BottomComposer';
import FoodIconBadge from './FoodIconBadge';
import FoodImageFrame from './FoodImageFrame';
import MacroSplitPreview from './MacroSplitPreview';
import styles from './FoodEntryDetailsPopup.module.css';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function FoodEntryDetailsPopup({
  title,
  category,
  foodIconId = '',
  foodImage = null,
  kcal,
  proteinG,
  carbsG,
  fatG,
  action = null,
  triggerClassName = '',
  children,
}) {
  const [open, setOpen] = useState(false);
  const macroForm = {
    proteinG,
    carbsG,
    fatG,
  };
  const resolvedTitle = title || 'Food details';
  const resolvedCategory = category || 'Meal';

  return (
    <span className={styles.triggerWrap}>
      <span
        className={joinClassNames(styles.triggerInnerWrap, triggerClassName)}
        onClick={() => setOpen(true)}
      >
        {children}
      </span>

      <BottomComposer
        open={open}
        onClose={() => setOpen(false)}
        title="Food details"
        subtitle={resolvedCategory}
        width="420px"
        surface="foodEntry"
        heightMode="content"
        dismissOnBackdrop
        headerAlign="center"
      >
        <FoodDetailContent
          title={resolvedTitle}
          category={resolvedCategory}
          foodIconId={foodIconId}
          foodImage={foodImage}
          kcal={kcal}
          proteinG={proteinG}
          carbsG={carbsG}
          fatG={fatG}
          macroForm={macroForm}
          action={action}
        />
      </BottomComposer>
    </span>
  );
}

function FoodDetailContent({
  title,
  category,
  foodIconId,
  foodImage,
  kcal,
  proteinG,
  carbsG,
  fatG,
  macroForm,
  action,
}) {
  const calorieText = formatValueWithUnit(kcal, 'kcal');
  const macroSummary = [
    `${formatValueWithUnit(proteinG, 'g')} protein`,
    `${formatValueWithUnit(carbsG, 'g')} carbs`,
    `${formatValueWithUnit(fatG, 'g')} fats`,
  ].join(' • ');

  return (
    <article className={styles.detailsSurface} aria-label={`${title} details`}>
      <div className={styles.heroPanel}>
        <FoodImageFrame
          foodImage={foodImage}
          variant="hero"
          alt={`${title} photo`}
          imageLoading="eager"
          fallback={
            <div className={styles.heroFallback}>
              <FoodIconBadge
                foodIconId={foodIconId}
                category={category}
                label={title ? `${title} icon` : 'Food icon'}
                size="lg"
                presentation="bare"
                fallbackTone="meal"
                className={styles.heroFallbackIcon}
              />
            </div>
          }
        />
        {action ? <div className={styles.heroAction}>{action}</div> : null}
      </div>

      <div className={styles.titleBlock}>
        <p className={styles.eyebrow}>{category || 'Meal'}</p>
        <h3 className={styles.foodTitle}>{title}</h3>
        <p className={styles.foodMeta}>{calorieText} • {macroSummary}</p>
      </div>

      <section className={styles.nutritionCard} aria-label="Nutrition summary">
        <div className={styles.nutritionHeader}>
          <span className={styles.nutritionLabel}>Nutrition</span>
          <span className={styles.nutritionCalories}>{formatNumber(kcal)} kcal</span>
        </div>
        <MacroSplitPreview
          form={macroForm}
          variant="details"
          kcal={Number(kcal || 0)}
        />
      </section>
    </article>
  );
}
