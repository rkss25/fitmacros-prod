import { useState } from 'react';

import { formatNumber } from '../../lib/utils/format';
import BottomComposer from './BottomComposer';
import FoodIconBadge from './FoodIconBadge';
import FoodImageFrame from './FoodImageFrame';
import MacroSplitPreview from './MacroSplitPreview';
import { appIcons } from './appIcons';
import styles from './FoodEntryDetailsPopup.module.css';

const CategoryIcon = appIcons.composer.category;
const ServingIcon = appIcons.composer.serving;
const DescriptionIcon = appIcons.composer.description;

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function FoodEntryDetailsPopup({
  title,
  category,
  description = '',
  foodIconId = '',
  foodImage = null,
  kcal,
  proteinG,
  carbsG,
  fatG,
  servings = 1,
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
  const resolvedCategory = normalizeCategoryLabel(category);
  const resolvedServing = formatServingLabel(servings);
  const resolvedDescription = normalizeDescription(description);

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
        ariaLabel={`${resolvedTitle} details`}
        width="460px"
        surface="card"
        dismissOnBackdrop
        showHeader={false}
        bodyPadding="none"
        initialFocusTarget="container"
      >
        <FoodDetailContent
          title={resolvedTitle}
          category={resolvedCategory}
          description={resolvedDescription}
          serving={resolvedServing}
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
  description,
  serving,
  foodIconId,
  foodImage,
  kcal,
  macroForm,
  action,
}) {
  const descriptionText = description || 'No description added yet.';

  return (
    <article className={styles.detailsSurface} aria-label={`${title} details`}>
      <div className={styles.presentationCard}>
        <div className={styles.heroPanel}>
          <FoodImageFrame
            foodImage={foodImage}
            variant="hero"
            alt={`${title} photo`}
            imageLoading="eager"
            className={styles.heroFrame}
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
          <span className={styles.heroHandleMask} aria-hidden="true" />
          {action ? <div className={styles.heroAction}>{action}</div> : null}
        </div>

        <section className={styles.profileCard} aria-label="Food profile summary">
          <div className={styles.macroSplitSection} aria-label="Macro split">
            <MacroSplitPreview
              form={macroForm}
              variant="details"
              kcal={Number(kcal || 0)}
            />
          </div>

          <h3 className={styles.foodTitle}>{title}</h3>

          <dl className={styles.detailList}>
            <div className={styles.detailItem}>
              <dt className={styles.detailLabelWrap}>
                <CategoryIcon className={styles.detailIcon} aria-hidden="true" />
                <span className={styles.detailLabel}>Category</span>
              </dt>
              <dd className={styles.detailValue}>{category}</dd>
            </div>

            <div className={styles.detailItem}>
              <dt className={styles.detailLabelWrap}>
                <ServingIcon className={styles.detailIcon} aria-hidden="true" />
                <span className={styles.detailLabel}>Serving</span>
              </dt>
              <dd className={styles.detailValue}>{serving}</dd>
            </div>

            <div className={styles.detailItem}>
              <dt className={styles.detailLabelWrap}>
                <DescriptionIcon className={styles.detailIcon} aria-hidden="true" />
                <span className={styles.detailLabel}>Description</span>
              </dt>
              <dd className={joinClassNames(styles.detailValue, styles.descriptionValue, !description ? styles.descriptionMuted : '')}>
                {descriptionText}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </article>
  );
}

function normalizeCategoryLabel(category) {
  const raw = String(category || '').trim();
  if (!raw) return 'Meal';
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function normalizeDescription(description) {
  return String(description || '').trim();
}

function formatServingLabel(servings) {
  const amount = Number(servings || 1);
  if (!Number.isFinite(amount) || amount <= 0) {
    return '1 serving';
  }

  const formatted = formatNumber(amount);
  return `${formatted} serving${amount === 1 ? '' : 's'}`;
}
