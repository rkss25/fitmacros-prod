import { typography } from '../../styles/typography';
import { useState } from 'react';
import { formatDisplayDate, formatEntryTime } from '../../lib/utils/date';
import { formatNumber, formatValueWithUnit } from '../../lib/utils/format';
import { toTitleCase } from '../../lib/utils/text';
import LogInfoPopup from './LogInfoPopup';
import { buildMacroSummaryLineParts, getMacroSplitMetrics, truncateFoodDetailName } from '../../lib/ui/macroSplit';

const ACTION_LANE_RIGHT = 8;
const ACTION_LANE_WIDTH = 28;
const TIMESTAMP_GAP_TO_ACTION_LANE = 12;
const TIMESTAMP_MAX_WIDTH_WITH_ACTION = 76;
const TIMESTAMP_MAX_WIDTH_NO_ACTION = 82;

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
  titleText = '',
  style = {},
}) {
  const [infoOpen, setInfoOpen] = useState(false);
  const hasAction = Boolean(action);

  const normalizedLoggedAt = normalizeDate(loggedAt);
  const fallbackDate = normalizedLoggedAt ? formatDisplayDate(normalizedLoggedAt) : '';
  const fallbackTime = normalizedLoggedAt ? formatEntryTime(normalizedLoggedAt) : '';

  const resolvedTrailingDate = trailingDate || trailingMeta || fallbackDate;
  const resolvedTrailingTime = trailingTime || fallbackTime;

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
    normalizedServings !== '' &&
    normalizedServings !== null &&
    normalizedServings !== undefined;

  const categoryLabel = category ? toTitleCase(category) : '';
  const categoryMeta =
    categoryLabel && hasServings
      ? `${categoryLabel} (${normalizedServings}x)`
      : categoryLabel || (hasServings ? `(${normalizedServings}x)` : '');

  const foodDetailTitle = truncateFoodDetailName(name || 'Untitled Entry');
  const macroSplitMetrics = getMacroSplitMetrics({ proteinG, carbsG, fatG });
  const foodDetailSummary = buildMacroSummaryLineParts({ kcal, proteinG, carbsG, fatG });

  const actionLaneWidth = hasAction ? ACTION_LANE_WIDTH : 0;
  const timestampRightOffset = hasAction
    ? ACTION_LANE_RIGHT + ACTION_LANE_WIDTH + TIMESTAMP_GAP_TO_ACTION_LANE
    : 10;
  const trailingMetaMaxWidth = hasAction
    ? TIMESTAMP_MAX_WIDTH_WITH_ACTION
    : TIMESTAMP_MAX_WIDTH_NO_ACTION;

  const contentRightPadding = hasTrailingMeta
    ? timestampRightOffset + trailingMetaMaxWidth + 4
    : hasAction
      ? ACTION_LANE_RIGHT + ACTION_LANE_WIDTH + 8
      : 0;

  return (
    <div
      className={`food-entry-row${compact ? ' food-entry-row--compact' : ''}`}
      title={resolvedTitle}
      style={{
        ...rowStyle,
        ...(compact ? compactRowStyle : null),
        ...(hasAction ? rowWithActionStyle : null),
        ...style,
      }}
    >
      {hasTrailingMeta ? (
        <div
          style={{
            ...trailingMetaOverlayStyle,
            right: timestampRightOffset,
            maxWidth: trailingMetaMaxWidth,
          }}
        >
          {resolvedTrailingDate ? (
            <sup
              style={trailingDateStyle}
              aria-label={resolvedTrailingDateAriaLabel || undefined}
            >
              {resolvedTrailingDate}
            </sup>
          ) : null}
          {resolvedTrailingTime ? (
            <sup
              style={trailingTimeStyle}
              aria-label={resolvedTrailingTimeAriaLabel || undefined}
            >
              {resolvedTrailingTime}
            </sup>
          ) : null}
        </div>
      ) : null}

      <div
        style={{
          ...contentWrapStyle,
          ...(contentRightPadding
            ? { paddingRight: `${contentRightPadding}px` }
            : null),
        }}
      >
        <div style={titleRowStyle}>
          <div style={titleLeadWrapStyle}>
            {leadingIndicator ? (
              <span style={leadingIndicatorWrapStyle}>{leadingIndicator}</span>
            ) : null}

            <div style={nameMetaWrapStyle}>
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
                  style={nameButtonStyle}
                >
                  <span
                    style={{
                      ...nameStyle,
                      ...(compact ? compactNameStyle : null),
                      ...(truncate || compact ? truncatedNameStyle : null),
                    }}
                  >
                    {name || 'Untitled Entry'}
                  </span>
                </button>
              </LogInfoPopup>

              {categoryMeta ? (
                <span style={categoryStyle}>{categoryMeta}</span>
              ) : null}
            </div>
          </div>
        </div>

        <div style={metaRowStyle}>
          <div style={statsLineStyle}>
            <span style={inlineStatStyle}>{buildNutritionLine({ kcal, proteinG, carbsG, fatG })}</span>
          </div>
        </div>
      </div>

      {hasAction ? (
        <div
          style={{
            ...actionWrapStyle,
            right: ACTION_LANE_RIGHT,
            width: actionLaneWidth,
          }}
        >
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
    <span style={foodDetailBarTrackStyle} aria-hidden="true">
      {metrics.map((metric) => (
        <span
          key={metric.key}
          style={{
            ...foodDetailBarSegmentStyle,
            width: `${metric.widthPercent}%`,
            background: metric.color,
          }}
        />
      ))}
    </span>
  );
}

function FoodDetailNutritionLine({ summary }) {
  return (
    <span style={foodDetailNutritionLineStyle}>
      <span style={foodDetailKcalStyle}>{summary.kcalText}</span>
      {summary.metrics.map((metric, index) => (
        <span key={metric.key} style={{ ...foodDetailMacroPartStyle, color: metric.color }}>
          <span style={foodDetailSeparatorStyle}> • </span>
          {metric.text}
        </span>
      ))}
    </span>
  );
}

const foodDetailBarTrackStyle = {
  width: '100%',
  height: 6,
  display: 'flex',
  overflow: 'hidden',
  borderRadius: 999,
  background: 'color-mix(in srgb, var(--surface-elevated) 80%, var(--divider))',
};

const foodDetailBarSegmentStyle = {
  height: '100%',
  display: 'block',
  minWidth: 0,
};

const foodDetailNutritionLineStyle = {
  ...typography.rowMeta,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 0,
  whiteSpace: 'nowrap',
  minWidth: 0,
};

const foodDetailKcalStyle = {
  color: 'var(--type-color-body)',
  fontWeight: 500,
  marginRight: 0,
};

const foodDetailMacroPartStyle = {
  fontWeight: 500,
};

const foodDetailSeparatorStyle = {
  color: 'var(--text-soft)',
};

const rowStyle = {
  position: 'relative',
  display: 'block',
  padding: '8px 10px',
  minHeight: 0,
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'var(--surface-strong)',
  boxShadow: 'var(--shadow-sm)',
};

const compactRowStyle = {
  padding: '7px 10px',
  minHeight: 0,
};

const rowWithActionStyle = {
  paddingRight: 48,
};

const contentWrapStyle = {
  display: 'grid',
  gap: 2,
  minWidth: 0,
};

const titleRowStyle = {
  minWidth: 0,
};

const titleLeadWrapStyle = {
  display: 'flex',
  alignItems: 'baseline',
  gap: 5,
  minWidth: 0,
};

const leadingIndicatorWrapStyle = {
  display: 'flex',
  alignItems: 'center',
  flexShrink: 0,
};

const nameMetaWrapStyle = {
  display: 'flex',
  alignItems: 'baseline',
  gap: 5,
  minWidth: 0,
  flexWrap: 'nowrap',
};

const nameStyle = {
  ...typography.rowTitle,
  minWidth: 0,
};

const compactNameStyle = {
  ...typography.rowTitle,
};

const categoryStyle = {
  ...typography.rowMeta,
  flexShrink: 0,
  whiteSpace: 'nowrap',
};

const metaRowStyle = {
  minWidth: 0,
};

const trailingMetaOverlayStyle = {
  position: 'absolute',
  top: 8,
  display: 'grid',
  textAlign: 'right',
  justifyItems: 'end',
  pointerEvents: 'none',
};

const trailingDateStyle = {
  ...typography.rowMeta,
  display: 'block',
  whiteSpace: 'nowrap',
};

const trailingTimeStyle = {
  ...typography.rowMeta,
  display: 'block',
  whiteSpace: 'nowrap',
};

const statsLineStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  minWidth: 0,
  flexWrap: 'nowrap',
  overflow: 'hidden',
};

const inlineStatStyle = {
  ...typography.rowMeta,
  whiteSpace: 'nowrap',
  flexShrink: 0,
};

const actionWrapStyle = {
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  minHeight: 28,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
};


const nameButtonStyle = {
  padding: 0,
  margin: 0,
  border: 'none',
  background: 'transparent',
  color: 'inherit',
  display: 'inline-flex',
  minWidth: 0,
  cursor: 'pointer',
  textAlign: 'left',
};

const truncatedNameStyle = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  display: 'block',
  minWidth: 0,
};
