import { typography } from '../../styles/typography';
import { formatDisplayDate, formatEntryTime } from '../../lib/utils/date';
import { formatNumber, formatValueWithUnit } from '../../lib/utils/format';
import { toTitleCase } from '../../lib/utils/text';

const ACTION_LANE_RIGHT = 8;
const ACTION_LANE_WIDTH = 28;
const TIMESTAMP_GAP_TO_ACTION_LANE = 14;
const TIMESTAMP_MAX_WIDTH_WITH_ACTION = 72;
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
  const hasAction = Boolean(action);

  const normalizedLoggedAt = normalizeDate(loggedAt);

  const fallbackDate = normalizedLoggedAt
    ? formatDisplayDate(normalizedLoggedAt)
    : '';

  const fallbackTime = normalizedLoggedAt
    ? formatEntryTime(normalizedLoggedAt)
    : '';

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

  const actionLaneRightOffset = ACTION_LANE_RIGHT;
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
      ? ACTION_LANE_RIGHT + ACTION_LANE_WIDTH + 6
      : 0;

  return (
    <div
      className={`food-entry-row${compact ? ' food-entry-row--compact' : ''}`}
      title={resolvedTitle}
      style={{
        ...rowStyle,
        ...(compact ? compactRowStyle : null),
        ...(hasAction ? rowWithActionStyle : null),
        ...(compact && hasAction ? compactRowWithActionStyle : null),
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
              <span
                style={{
                  ...nameStyle,
                  ...(compact ? compactNameStyle : null),
                  ...(truncate || compact ? truncatedNameStyle : null),
                }}
              >
                {name || 'Untitled Entry'}
              </span>

              {categoryMeta ? (
                <sup style={categoryStyle}>{categoryMeta}</sup>
              ) : null}
            </div>
          </div>
        </div>

        <div style={metaRowStyle}>
          <div style={statsLineStyle}>
            <InlineStat value={kcal} label="kcal" />
            <InlineStat value={proteinG} label="P" />
            <InlineStat value={carbsG} label="C" />
            <InlineStat value={fatG} label="F" />
          </div>
        </div>
      </div>

      {hasAction ? (
        <div
          style={{
            ...actionWrapStyle,
            right: actionLaneRightOffset,
            width: actionLaneWidth,
          }}
        >
          {action}
        </div>
      ) : null}
    </div>
  );
}

/* ---------- helpers ---------- */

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

function InlineStat({ value, label }) {
  const isKcal = label === 'kcal';

  return (
    <span style={inlineStatStyle}>
      {isKcal
        ? formatValueWithUnit(value, 'kcal')
        : `${formatValueWithUnit(value, 'g')} ${label}`}
    </span>
  );
}

/* ---------- styles ---------- */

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
  paddingRight: 46,
};

const compactRowWithActionStyle = {
  paddingRight: 46,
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
  fontSize: '10px',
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
  height: 16,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const truncatedNameStyle = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  display: 'block',
  minWidth: 0,
};

// FILE: /src/components/ui/FoodEntryRow.jsx