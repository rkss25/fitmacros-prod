import { useState } from 'react';

import { formatDisplayDate, formatEntryTime } from '../../lib/utils/date';
import { formatNumber, formatValueWithUnit } from '../../lib/utils/format';
import { toTitleCase } from '../../lib/utils/text';
import LogInfoPopup from './LogInfoPopup';
import { buildMacroSummaryLineParts, getMacroSplitMetrics, truncateFoodDetailName } from '../../lib/ui/macroSplit';

import styles from './FoodEntryRow.module.css';

const ACTION_LANE_RIGHT = 8;
const ACTION_LANE_WIDTH = 28;
const TIMESTAMP_GAP_TO_ACTION_LANE = 20;
const TIMESTAMP_MAX_WIDTH_WITH_ACTION = 88;
const TIMESTAMP_MAX_WIDTH_NO_ACTION = 92;

export default function FoodEntryRow({
  name,
  category,
  loggedAt,
  trailingMeta = '',
  trailingMetaAriaLabel = '',
  trailingDate = '',
  trailingDateAriaLabel = '',
  trailingTime = '',
  trailingTimeAriaLabel = '',
  proteinG,
  carbsG,
  fatG,
  kcal,
  servings = 1,
  action = null,
  leadingIndicator = null,
  compact = false,
  truncate = false,
  variant = 'default',
  showCategoryMeta = true,
  showServings = true,
  showTrailingMeta = true,
  actionInset = ACTION_LANE_RIGHT,
  actionWidth = ACTION_LANE_WIDTH,
  titleText = '',
  style = {},
  className = '',
}) {
  const [infoOpen, setInfoOpen] = useState(false);
  const hasAction = Boolean(action);

  const normalizedLoggedAt = normalizeDate(loggedAt);
  const fallbackDate = normalizedLoggedAt ? formatDisplayDate(normalizedLoggedAt) : '';
  const fallbackTime = normalizedLoggedAt ? formatEntryTime(normalizedLoggedAt) : '';

  const resolvedTrailingDate = showTrailingMeta ? trailingDate || trailingMeta || fallbackDate : '';
  const resolvedTrailingTime = showTrailingMeta ? trailingTime || fallbackTime : '';

  const resolvedTrailingDateAriaLabel =
    trailingDateAriaLabel ||
    trailingMetaAriaLabel ||
    (resolvedTrailingDate ? `Date ${resolvedTrailingDate}` : '');

  const resolvedTrailingTimeAriaLabel =
    trailingTimeAriaLabel ||
    (resolvedTrailingTime ? `Time ${resolvedTrailingTime}` : '');

  const resolvedTitle = titleText || name || 'Untitled Entry';
  const hasTrailingMeta = Boolean(resolvedTrailingDate || resolvedTrailingTime);

  const normalizedServings = formatNumber(servings);
  const hasServings =
    showServings &&
    normalizedServings !== '' &&
    normalizedServings !== null &&
    normalizedServings !== undefined;

  const categoryLabel = showCategoryMeta && category ? toTitleCase(category) : '';
  const categoryMeta =
    categoryLabel && hasServings
      ? `${categoryLabel} (${normalizedServings}x)`
      : categoryLabel || (hasServings ? `(${normalizedServings}x)` : '');

  const foodDetailTitle = truncateFoodDetailName(name || 'Untitled Entry');
  const macroSplitMetrics = getMacroSplitMetrics({ proteinG, carbsG, fatG });
  const foodDetailSummary = buildMacroSummaryLineParts({ kcal, proteinG, carbsG, fatG });

  const actionLaneWidth = hasAction ? actionWidth : 0;
  const timestampRightOffset = hasAction
    ? actionInset + actionWidth + TIMESTAMP_GAP_TO_ACTION_LANE
    : 10;
  const trailingMetaMaxWidth = hasAction
    ? TIMESTAMP_MAX_WIDTH_WITH_ACTION
    : TIMESTAMP_MAX_WIDTH_NO_ACTION;

  const contentRightPadding = hasTrailingMeta
    ? timestampRightOffset + trailingMetaMaxWidth + 4
    : hasAction
      ? actionInset + actionWidth + 12
      : 0;

  const rowClassName = [
    'food-entry-row',
    styles.row,
    compact ? 'food-entry-row--compact' : '',
    compact ? styles.compact : '',
    hasAction ? styles.withAction : '',
    variant === 'today' ? styles.todayVariant : '',
    className,
  ].filter(Boolean).join(' ');

  const rowVars = {
    '--food-entry-trailing-right': `${timestampRightOffset}px`,
    '--food-entry-trailing-max-width': `${trailingMetaMaxWidth}px`,
    '--food-entry-content-padding-right': contentRightPadding ? `${contentRightPadding}px` : '0px',
    '--food-entry-action-right': `${actionInset}px`,
    '--food-entry-action-width': `${actionLaneWidth}px`,
    ...style,
  };

  return (
    <div
      className={rowClassName}
      title={resolvedTitle}
      style={rowVars}
    >
      {hasTrailingMeta ? (
        <div className={styles.trailingMetaOverlay}>
          {resolvedTrailingDate ? (
            <sup
              className={styles.trailingDate}
              aria-label={resolvedTrailingDateAriaLabel || undefined}
            >
              {resolvedTrailingDate}
            </sup>
          ) : null}
          {resolvedTrailingTime ? (
            <sup
              className={styles.trailingTime}
              aria-label={resolvedTrailingTimeAriaLabel || undefined}
            >
              {resolvedTrailingTime}
            </sup>
          ) : null}
        </div>
      ) : null}

      <div className={styles.contentWrap}>
        <div className={styles.titleRow}>
          <div className={styles.titleLeadWrap}>
            {leadingIndicator ? (
              <span className={styles.leadingIndicatorWrap}>{leadingIndicator}</span>
            ) : null}

            <div className={styles.nameMetaWrap}>
              <LogInfoPopup
                open={infoOpen}
                onOpenChange={setInfoOpen}
                title={foodDetailTitle}
                categoryMeta={categoryMeta}
                stackedBar={<FoodDetailMacroBar metrics={macroSplitMetrics} />}
                nutritionLine={<FoodDetailNutritionLine summary={foodDetailSummary} />}
              >
                <button
                  type="button"
                  className={styles.nameButton}
                >
                  <span
                    className={[
                      styles.name,
                      truncate || compact ? styles.truncatedName : '',
                    ].filter(Boolean).join(' ')}
                  >
                    {name || 'Untitled Entry'}
                  </span>
                </button>
              </LogInfoPopup>

              {categoryMeta ? (
                <span className={styles.category}>{categoryMeta}</span>
              ) : null}
            </div>
          </div>
        </div>

        <div className={styles.metaRow}>
          <div className={styles.statsLine}>
            <span className={styles.inlineStat}>{buildNutritionLine({ kcal, proteinG, carbsG, fatG })}</span>
          </div>
        </div>
      </div>

      {hasAction ? (
        <div className={styles.actionWrap}>
          {action}
        </div>
      ) : null}
    </div>
  );
}

function normalizeDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value?.toDate === 'function') {
    return value.toDate();
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

function buildNutritionLine({ kcal, proteinG, carbsG, fatG }) {
  return [
    formatValueWithUnit(kcal, 'kcal'),
    `${formatValueWithUnit(proteinG, 'g')} P`,
    `${formatValueWithUnit(carbsG, 'g')} C`,
    `${formatValueWithUnit(fatG, 'g')} F`,
  ].join(' • ');
}

function FoodDetailMacroBar({ metrics = [] }) {
  return (
    <span className={styles.foodDetailBarTrack} aria-hidden="true">
      {metrics.map((metric) => (
        <span
          key={metric.key}
          className={styles.foodDetailBarSegment}
          style={{
            '--food-detail-segment-width': `${metric.widthPercent}%`,
            '--food-detail-segment-color': metric.color,
          }}
        />
      ))}
    </span>
  );
}

function FoodDetailNutritionLine({ summary }) {
  return (
    <span className={styles.foodDetailNutritionLine}>
      <span className={styles.foodDetailKcal}>{summary.kcalText}</span>
      {summary.metrics.map((metric) => (
        <span
          key={metric.key}
          className={styles.foodDetailMacroPart}
          style={{ '--food-detail-macro-color': metric.color }}
        >
          <span className={styles.foodDetailSeparator}> • </span>
          {metric.text}
        </span>
      ))}
    </span>
  );
}
