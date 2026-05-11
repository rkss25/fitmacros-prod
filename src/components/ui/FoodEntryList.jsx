import styles from './FoodEntryList.module.css';

export const logSectionFoodEntryListBodyClassName = styles.entryList;
export const logSectionFoodEntryCardClassName = styles.entryCard;
export const LOG_SECTION_FOOD_ROW_ACTION_INSET = 16;
export const LOG_SECTION_FOOD_ROW_ACTION_WIDTH = 38;

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function FoodEntryListItem({
  children,
  removing = false,
  className = '',
}) {
  return (
    <div
      className={joinClassNames(
        styles.entryShell,
        removing ? styles.entryShellRemoving : '',
        className
      )}
    >
      {children}
    </div>
  );
}
