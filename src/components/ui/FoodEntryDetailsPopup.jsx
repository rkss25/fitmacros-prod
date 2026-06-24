import { useState } from 'react';

import { formatNumber } from '../../lib/utils/format';
import { appIcons } from './appIcons';
import BottomComposer from './BottomComposer';
import FoodIconBadge from './FoodIconBadge';
import FoodImageFrame from './FoodImageFrame';
import MacroSplitPreview from './MacroSplitPreview';
import styles from './FoodEntryDetailsPopup.module.css';

const DetailDescriptionIcon = appIcons.composer.description;
const DetailServingIcon = appIcons.composer.serving;
const DetailCategoryIcon = appIcons.composer.category;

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
  proteinG,
  carbsG,
  fatG,
  macroForm,
  action,
}) {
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

      <div className={styles.contentPanel}>
        <div className={styles.metaRail} aria-label="Food summary details">
          <DetailMetaItem
            icon={DetailCategoryIcon}
            label="Category"
            value={category}
          />
          <DetailMetaItem
            icon={DetailServingIcon}
            label="Serving"
            value={serving}
          />
          <DetailMetaItem
            icon={DetailDescriptionIcon}
            label="Description"
            value={description ? 'Added' : 'None'}
          />
        </div>

        <div className={styles.titleBlock}>
          <h3 className={styles.foodTitle}>{title}</h3>
          <p className={joinClassNames(styles.descriptionText, !description ? styles.descriptionMuted : '')}>
            {description || 'No description added yet.'}
          </p>
        </div>

        <section className={styles.macroSplitSection} aria-label="Macro split">
          <MacroSplitPreview
            form={macroForm}
            variant="details"
            kcal={Number(kcal || 0)}
          />
        </section>
      </div>
    </article>
  );
}

function DetailMetaItem({ icon: Icon, label, value }) {
  return (
    <div className={styles.metaItem}>
      <span className={styles.metaIconWrap} aria-hidden="true">
        <Icon size={22} strokeWidth={2.15} />
      </span>
      <span className={styles.metaCopy}>
        <span className={styles.metaLabel}>{label}</span>
        <span className={styles.metaValue}>{value}</span>
      </span>
    </div>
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
