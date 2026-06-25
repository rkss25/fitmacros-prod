import { useMemo, useState } from 'react';

import { formatNumber } from '../../lib/utils/format';
import { formatEntryTime } from '../../lib/utils/date';
import BottomComposer from './BottomComposer';
import FavoriteToggleButton from './FavoriteToggleButton';
import FoodIconBadge from './FoodIconBadge';
import FoodImageFrame from './FoodImageFrame';
import MacroSplitPreview from './MacroSplitPreview';
import { appIcons } from './appIcons';
import styles from './FoodEntryDetailsPopup.module.css';

const ExpandIcon = appIcons.history.expand;
const CollapseIcon = appIcons.history.collapse;
const DESCRIPTION_PREVIEW_CHAR_LIMIT = 180;
const DESCRIPTION_PREVIEW_LINE_LIMIT = 4;
const DESCRIPTION_EXPANDED_CHAR_LIMIT = 720;
const DESCRIPTION_EXPANDED_LINE_LIMIT = 10;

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
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const descriptionState = useMemo(() => buildDescriptionState(description), [description]);
  const visibleDescription = descriptionState.hasDescription
    ? (descriptionExpanded ? descriptionState.expandedText : descriptionState.previewText)
    : 'No description added yet.';
  const canExpandDescription = descriptionState.canExpand;
  const showDescriptionMoreIndicator = descriptionExpanded && descriptionState.hasOverflowAfterExpanded;
  const metadata = [category, serving, timestamp].filter(Boolean).join(' • ');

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
                fallbackTone="meal"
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
            align="start"
          />
        </div>

        <div className={styles.detailSection}>
          <div className={styles.descriptionHeaderRow}>
            <h4 className={styles.sectionLabel}>Description</h4>
            {canExpandDescription ? (
              <button
                type="button"
                className={styles.descriptionToggle}
                onClick={() => setDescriptionExpanded((current) => !current)}
                aria-expanded={descriptionExpanded}
              >
                {descriptionExpanded ? 'See less' : 'See more'}
                {descriptionExpanded ? (
                  <CollapseIcon className={styles.descriptionToggleIcon} aria-hidden="true" />
                ) : (
                  <ExpandIcon className={styles.descriptionToggleIcon} aria-hidden="true" />
                )}
              </button>
            ) : null}
          </div>
          <div
            className={joinClassNames(
              styles.descriptionBox,
              descriptionExpanded ? styles.descriptionBoxExpanded : '',
              !descriptionState.hasDescription ? styles.descriptionMuted : '',
            )}
            data-has-overflow={showDescriptionMoreIndicator ? 'true' : undefined}
          >
            <p className={styles.descriptionText}>{visibleDescription}</p>
            {showDescriptionMoreIndicator ? (
              <span className={styles.descriptionMoreIndicator} aria-hidden="true">
                <ExpandIcon className={styles.descriptionMoreIcon} />
              </span>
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
  const time = formatEntryTime(value);
  return time || '';
}

function buildDescriptionState(description) {
  const normalized = normalizeDescription(description);
  if (!normalized) {
    return {
      hasDescription: false,
      canExpand: false,
      previewText: '',
      expandedText: '',
      hasOverflowAfterExpanded: false,
    };
  }

  const lines = normalized.split(/\r?\n/);
  const previewByLine = lines.length > DESCRIPTION_PREVIEW_LINE_LIMIT
    ? `${lines.slice(0, DESCRIPTION_PREVIEW_LINE_LIMIT).join('\n').trim()}…`
    : normalized;
  const previewText = previewByLine.length > DESCRIPTION_PREVIEW_CHAR_LIMIT
    ? `${previewByLine.slice(0, DESCRIPTION_PREVIEW_CHAR_LIMIT).trimEnd()}…`
    : previewByLine;
  const canExpand = previewText !== normalized;

  return {
    hasDescription: true,
    canExpand,
    previewText,
    expandedText: normalized,
    hasOverflowAfterExpanded: lines.length > DESCRIPTION_EXPANDED_LINE_LIMIT || normalized.length > DESCRIPTION_EXPANDED_CHAR_LIMIT,
  };
}
