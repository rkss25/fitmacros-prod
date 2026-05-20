import { formatNumber, formatValueWithUnit } from '../../lib/utils/format';
import FavoriteToggleButton from './FavoriteToggleButton';
import FoodEntryDetailsPopup from './FoodEntryDetailsPopup';
import styles from './FoodEntryRow.module.css';

const ACTION_LANE_RIGHT = 8;
const ACTION_LANE_WIDTH = 28;
const TRAILING_INDICATOR_WIDTH = 24;
const TRAILING_INDICATOR_GAP = 8;

export default function FoodEntryRow({
  name,
  category,
  foodIconId = '',
  titleText = '',
  proteinG,
  carbsG,
  fatG,
  kcal,
  servings = 1,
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
  const hasAction = Boolean(action);
  const hasFavoriteControl = typeof onFavoriteToggle === 'function';
  const resolvedTrailingIndicator = trailingIndicator ?? (
    favoriteActive ? <FavoriteToggleButton active variant="indicator" title="Favorite" /> : null
  );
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

  return (
    <div className={rowClassName} title={resolvedTitle} style={rowVars}>
      <div className={styles.contentWrap}>
        <div className={styles.titleRow}>
          {leadingIndicator ? <span className={styles.leadingIndicatorWrap}>{leadingIndicator}</span> : null}
          <div className={styles.nameMetaWrap}>
            <FoodEntryDetailsPopup title={resolvedTitle} category={category} foodIconId={foodIconId} kcal={kcal} proteinG={proteinG} carbsG={carbsG} fatG={fatG} action={resolvedDetailAction}>
              <button type="button" className={styles.nameButton}>
                <span className={styles.name}>{resolvedTitle}</span>
              </button>
            </FoodEntryDetailsPopup>
            {showServingCount ? <span className={styles.servingMeta}>{normalizedServings}x</span> : null}
          </div>
        </div>
        <div className={styles.metaRow}>
          <div className={styles.statsLine}>
            <span className={styles.inlineStat}>{buildNutritionLine({ kcal, proteinG, carbsG, fatG })}</span>
          </div>
        </div>
      </div>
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
