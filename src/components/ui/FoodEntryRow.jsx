import { formatNumber, formatValueWithUnit } from '../../lib/utils/format';
import FoodEntryDetailsPopup from './FoodEntryDetailsPopup';
import styles from './FoodEntryRow.module.css';

const ACTION_LANE_RIGHT = 8;
const ACTION_LANE_WIDTH = 28;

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
  showServings = true,
  actionInset = ACTION_LANE_RIGHT,
  actionWidth = ACTION_LANE_WIDTH,
  style = {},
  className = '',
}) {
  const hasAction = Boolean(action);
  const resolvedTitle = titleText || name || 'Untitled Entry';
  const normalizedServings = formatNumber(servings);
  const showServingCount = showServings && normalizedServings !== '' && normalizedServings !== null && normalizedServings !== undefined && Number(normalizedServings) > 1;
  const actionLaneWidth = hasAction ? actionWidth : 0;
  const contentRightPadding = hasAction ? actionInset + actionWidth + 12 : 0;
  const rowClassName = ['food-entry-row', styles.row, hasAction ? styles.withAction : '', className].filter(Boolean).join(' ');
  const rowVars = {
    '--food-entry-content-padding-right': contentRightPadding ? `${contentRightPadding}px` : '0px',
    '--food-entry-action-right': `${actionInset}px`,
    '--food-entry-action-width': `${actionLaneWidth}px`,
    ...style,
  };

  return (
    <div className={rowClassName} title={resolvedTitle} style={rowVars}>
      <div className={styles.contentWrap}>
        <div className={styles.titleRow}>
          {leadingIndicator ? <span className={styles.leadingIndicatorWrap}>{leadingIndicator}</span> : null}
          <div className={styles.nameMetaWrap}>
            <FoodEntryDetailsPopup title={resolvedTitle} category={category} foodIconId={foodIconId} kcal={kcal} proteinG={proteinG} carbsG={carbsG} fatG={fatG}>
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
