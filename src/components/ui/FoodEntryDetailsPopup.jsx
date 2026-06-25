import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { formatNumber } from '../../lib/utils/format';
import { formatDisplayDate, formatEntryTime } from '../../lib/utils/date';
import BottomComposer from './BottomComposer';
import FavoriteToggleButton from './FavoriteToggleButton';
import FoodIconBadge from './FoodIconBadge';
import FoodImageFrame from './FoodImageFrame';
import MacroSplitPreview from './MacroSplitPreview';
import ScrollDownIndicator from './ScrollDownIndicator';
import styles from './FoodEntryDetailsPopup.module.css';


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
  loggedAt = null,
  createdAt = null,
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
  const resolvedServing = formatServingCount(servings);
  const resolvedDescription = normalizeDescription(description);
  const resolvedTimestamp = formatFoodTimestamp(loggedAt || createdAt);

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
          timestamp={resolvedTimestamp}
          foodIconId={foodIconId}
          foodImage={foodImage}
          kcal={kcal}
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
  timestamp,
  foodIconId,
  foodImage,
  kcal,
  macroForm,
  action,
}) {
  const descriptionBoxRef = useRef(null);
  const descriptionState = useMemo(() => buildDescriptionState(description), [description]);
  const [descriptionCanScroll, setDescriptionCanScroll] = useState(false);
  const metadata = [category, serving, timestamp].filter(Boolean).join(' • ');

  const updateDescriptionScrollState = useCallback(() => {
    const node = descriptionBoxRef.current;
    if (!node || !descriptionState.hasDescription) {
      setDescriptionCanScroll(false);
      return;
    }

    const hasOverflow = node.scrollHeight - node.clientHeight > 2;
    const hasMoreBelow = node.scrollTop + node.clientHeight < node.scrollHeight - 2;
    setDescriptionCanScroll(hasOverflow && hasMoreBelow);
  }, [descriptionState.hasDescription]);

  useEffect(() => {
    updateDescriptionScrollState();
    const node = descriptionBoxRef.current;
    if (!node || typeof ResizeObserver === 'undefined') {
      return undefined;
    }

    const observer = new ResizeObserver(() => updateDescriptionScrollState());
    observer.observe(node);
    return () => observer.disconnect();
  }, [descriptionState.text, updateDescriptionScrollState]);

  const scrollDescriptionDown = useCallback(() => {
    const node = descriptionBoxRef.current;
    if (!node) return;
    node.scrollBy({ top: node.clientHeight * 0.72, behavior: 'smooth' });
  }, []);

  return (
    <article className={styles.detailsSurface} aria-label={`${title} details`}>
      <section className={styles.imageSection} aria-label="Food photo">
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
                fallbackTone="muted"
                className={styles.heroFallbackIcon}
              />
            </div>
          }
        />
        <span className={styles.imageHandleMask} aria-hidden="true" />
      </section>

      <section className={styles.profileCard} aria-label="Food profile summary">
        <div className={styles.titleBlock}>
          <div className={styles.titleTextBlock}>
            <h3 className={styles.foodTitle}>{title}</h3>
            {metadata ? <p className={styles.metaLine}>{metadata}</p> : null}
          </div>
          {action ? <div className={styles.favoriteAction}>{action}</div> : null}
        </div>

        <div className={styles.detailSection}>
          <h4 className={styles.sectionLabel}>Macro Split</h4>
          <MacroSplitPreview
            form={macroForm}
            variant="details"
            kcal={Number(kcal || 0)}
            className={styles.macroSplit}
            align="center"
          />
        </div>

        <div className={styles.detailSection}>
          <h4 className={styles.sectionLabel}>Description</h4>
          <div className={styles.descriptionShell}>
            <div
              ref={descriptionBoxRef}
              className={joinClassNames(
                styles.descriptionBox,
                !descriptionState.hasDescription ? styles.descriptionMuted : '',
              )}
              onScroll={updateDescriptionScrollState}
            >
              <p className={styles.descriptionText}>{descriptionState.text}</p>
            </div>
            {descriptionCanScroll ? (
              <ScrollDownIndicator
                className={styles.descriptionScrollIndicator}
                onClick={scrollDescriptionDown}
                label="Scroll description"
              />
            ) : null}
          </div>
        </div>
      </section>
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

function formatServingCount(servings) {
  const amount = Number(servings || 1);
  if (!Number.isFinite(amount) || amount <= 0) {
    return '1x';
  }

  return `${formatNumber(amount)}x`;
}

function formatFoodTimestamp(value) {
  const date = formatDisplayDate(value);
  const time = formatEntryTime(value);

  if (date && time) {
    return `${date}, ${time}`;
  }

  return date || time || '';
}

function buildDescriptionState(description) {
  const normalized = normalizeDescription(description);

  if (!normalized) {
    return {
      hasDescription: false,
      text: 'No description added yet.',
    };
  }

  return {
    hasDescription: true,
    text: normalized,
  };
}
