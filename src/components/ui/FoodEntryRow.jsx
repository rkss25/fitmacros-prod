import { useCallback, useEffect, useRef, useState } from 'react';
import { formatNumber, formatValueWithUnit } from '../../lib/utils/format';
import FavoriteToggleButton from './FavoriteToggleButton';
import FoodEntryDetailsPopup from './FoodEntryDetailsPopup';
import FoodIconBadge from './FoodIconBadge';
import TapFeedbackButton from './TapFeedbackButton';
import styles from './FoodEntryRow.module.css';

const ACTION_LANE_RIGHT = 8;
const ACTION_LANE_WIDTH = 28;
const TRAILING_INDICATOR_WIDTH = 24;
const TRAILING_INDICATOR_GAP = 8;
const NAME_DRAG_THRESHOLD_PX = 4;
const NAME_DRAG_RETURN_MS = 180;

export default function FoodEntryRow({
  name,
  category,
  description = '',
  foodIconId = '',
  foodImage = null,
  titleText = '',
  proteinG,
  carbsG,
  fatG,
  kcal,
  servings = 1,
  loggedAt = null,
  createdAt = null,
  action = null,
  leadingIndicator = null,
  trailingIndicator = null,
  detailAction = null,
  favoriteActive = false,
  onFavoriteToggle,
  favoriteToggleDisabled = false,
  favoriteToggleTitle = '',
  showServings = true,
  actionInset = ACTION_LANE_RIGHT,
  actionWidth = ACTION_LANE_WIDTH,
  style = {},
  className = '',
}) {
  const nameButtonRef = useRef(null);
  const nameViewportRef = useRef(null);
  const nameTextRef = useRef(null);
  const nameDragRef = useRef({
    pointerId: null,
    startX: 0,
    startOffset: 0,
    maxOffset: 0,
    moved: false,
    suppressNextClick: false,
    returnTimer: 0,
  });
  const [nameDragOffset, setNameDragOffset] = useState(0);
  const [nameDragActive, setNameDragActive] = useState(false);
  const [nameDragReturning, setNameDragReturning] = useState(false);

  const resetNameDrag = useCallback(() => {
    window.clearTimeout(nameDragRef.current.returnTimer);
    setNameDragActive(false);
    setNameDragReturning(true);
    setNameDragOffset(0);
    nameDragRef.current.returnTimer = window.setTimeout(() => {
      setNameDragReturning(false);
    }, NAME_DRAG_RETURN_MS);
  }, []);

  const handleNamePointerDown = useCallback((event) => {
    if (event.button !== undefined && event.button !== 0) {
      return;
    }

    const buttonEl = nameButtonRef.current;
    const viewportEl = nameViewportRef.current;
    const textEl = nameTextRef.current;
    if (!buttonEl || !viewportEl || !textEl) {
      return;
    }

    const maxOffset = Math.max(0, textEl.scrollWidth - viewportEl.clientWidth);
    if (maxOffset <= 1) {
      return;
    }

    window.clearTimeout(nameDragRef.current.returnTimer);
    nameDragRef.current = {
      ...nameDragRef.current,
      pointerId: event.pointerId,
      startX: event.clientX,
      startOffset: nameDragOffset,
      maxOffset,
      moved: false,
      suppressNextClick: false,
    };

    setNameDragReturning(false);
    buttonEl.setPointerCapture?.(event.pointerId);
  }, [nameDragOffset]);

  const handleNamePointerMove = useCallback((event) => {
    const drag = nameDragRef.current;
    if (drag.pointerId !== event.pointerId) {
      return;
    }

    const delta = drag.startX - event.clientX;
    if (Math.abs(delta) > NAME_DRAG_THRESHOLD_PX) {
      drag.moved = true;
      drag.suppressNextClick = true;
      setNameDragActive(true);
    }

    if (!drag.moved) {
      return;
    }

    event.preventDefault();
    setNameDragOffset(clamp(drag.startOffset + delta, 0, drag.maxOffset));
  }, []);

  const handleNamePointerEnd = useCallback((event) => {
    const drag = nameDragRef.current;
    if (drag.pointerId !== event.pointerId) {
      return;
    }

    nameButtonRef.current?.releasePointerCapture?.(event.pointerId);
    drag.pointerId = null;

    if (drag.moved) {
      event.preventDefault();
      resetNameDrag();
    }
  }, [resetNameDrag]);

  const handleNameClickCapture = useCallback((event) => {
    if (!nameDragRef.current.suppressNextClick) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    nameDragRef.current.suppressNextClick = false;
  }, []);

  useEffect(() => () => {
    window.clearTimeout(nameDragRef.current.returnTimer);
  }, []);

  const hasAction = Boolean(action);
  const hasFavoriteControl = typeof onFavoriteToggle === 'function';
  const resolvedTrailingIndicator = trailingIndicator;
  const resolvedDetailAction = detailAction ?? (
    hasFavoriteControl ? (
      <FavoriteToggleButton
        active={favoriteActive}
        onToggle={onFavoriteToggle}
        title={favoriteToggleTitle || (favoriteActive ? 'Unfavorite' : 'Favorite')}
        disabled={favoriteToggleDisabled}
      />
    ) : null
  );
  const hasTrailingIndicator = Boolean(resolvedTrailingIndicator);
  const resolvedTitle = titleText || name || 'Untitled Entry';
  const normalizedServings = formatNumber(servings);
  const showServingCount = showServings && normalizedServings !== '' && normalizedServings !== null && normalizedServings !== undefined && Number(normalizedServings) > 1;
  const actionLaneWidth = hasAction ? actionWidth : 0;
  const trailingLaneWidth = hasTrailingIndicator ? TRAILING_INDICATOR_WIDTH : 0;
  const rightLaneGap = hasAction && hasTrailingIndicator ? TRAILING_INDICATOR_GAP : 0;
  const rightLaneWidth = actionLaneWidth + trailingLaneWidth + rightLaneGap;
  const contentRightPadding = rightLaneWidth ? actionInset + rightLaneWidth + 12 : 0;
  const trailingIndicatorRight = hasAction
    ? actionInset + actionWidth + TRAILING_INDICATOR_GAP
    : actionInset;
  const rowClassName = ['food-entry-row', styles.row, hasAction ? styles.withAction : '', className].filter(Boolean).join(' ');
  const rowVars = {
    '--food-entry-content-padding-right': contentRightPadding ? `${contentRightPadding}px` : '0px',
    '--food-entry-action-right': `${actionInset}px`,
    '--food-entry-action-width': `${actionLaneWidth}px`,
    '--food-entry-trailing-indicator-right': `${trailingIndicatorRight}px`,
    '--food-entry-trailing-indicator-width': `${trailingLaneWidth}px`,
    ...style,
  };
  const detailsTriggerClassName = [
    styles.detailsTriggerButton,
    nameDragActive ? styles.nameButtonDragging : '',
    nameDragReturning ? styles.nameButtonReturning : '',
  ].filter(Boolean).join(' ');
  const nameStyle = {
    '--food-entry-name-offset': nameDragOffset.toFixed(2),
  };

  return (
    <div className={rowClassName} title={resolvedTitle} style={rowVars} data-uiux-food-row="true">
      <FoodEntryDetailsPopup
        title={resolvedTitle}
        category={category}
        description={description}
        foodIconId={foodIconId}
        foodImage={foodImage}
        kcal={kcal}
        proteinG={proteinG}
        carbsG={carbsG}
        fatG={fatG}
        servings={servings}
        loggedAt={loggedAt}
        createdAt={createdAt}
        action={resolvedDetailAction}
        triggerClassName={styles.detailsTriggerWrap}
      >
        <TapFeedbackButton
          ref={nameButtonRef}
          type="button"
          className={detailsTriggerClassName}
          title={resolvedTitle}
          data-no-press="true"
          style={nameStyle}
          onPointerDown={handleNamePointerDown}
          onPointerMove={handleNamePointerMove}
          onPointerUp={handleNamePointerEnd}
          onPointerCancel={handleNamePointerEnd}
          onClickCapture={handleNameClickCapture}
        >
          <FoodIconBadge
            foodIconId={foodIconId}
            foodImage={foodImage}
            category={category}
            label={resolvedTitle ? `${resolvedTitle} icon` : 'Food icon'}
            size="sm"
            presentation="bare"
            fallbackTone="muted"
            className={styles.foodIcon}
          />
          <span className={styles.textContent}>
            <span className={styles.titleRow}>
              {leadingIndicator ? <span className={styles.leadingIndicatorWrap}>{leadingIndicator}</span> : null}
              <span className={styles.nameMetaWrap}>
                <span ref={nameViewportRef} className={styles.nameViewport}>
                  <span ref={nameTextRef} className={styles.name}>{resolvedTitle}</span>
                </span>
                {showServingCount ? <span className={styles.servingMeta}>{normalizedServings}x</span> : null}
              </span>
            </span>
            <span className={styles.metaRow}>
              <span className={styles.statsLine}>
                <span className={styles.inlineStat}>{buildNutritionLine({ kcal, proteinG, carbsG, fatG })}</span>
              </span>
            </span>
          </span>
        </TapFeedbackButton>
      </FoodEntryDetailsPopup>
      {hasTrailingIndicator ? <div className={styles.trailingIndicatorWrap}>{resolvedTrailingIndicator}</div> : null}
      {hasAction ? <div className={styles.actionWrap}>{action}</div> : null}
    </div>
  );
}

function buildNutritionLine({ kcal, proteinG, carbsG, fatG }) {
  return [
    formatValueWithUnit(kcal, 'kcal'),
    `${formatValueWithUnit(proteinG, 'g')} P`,
    `${formatValueWithUnit(carbsG, 'g')} C`,
    `${formatValueWithUnit(fatG, 'g')} F`,
  ].join(' • ');
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
