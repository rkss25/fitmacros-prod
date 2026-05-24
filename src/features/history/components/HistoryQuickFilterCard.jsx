import Card from '../../../components/ui/Card';
import { appIcons } from '../../../components/ui/appIcons';

import styles from './HistoryQuickFilterCard.module.css';

const CalendarIcon = appIcons.controls.calendar;

export default function HistoryQuickFilterCard({
  options = [],
  selectedValue = '7',
  onSelect,
  onCalendarClick,
  onLockedOptionClick,
  calendarActive = false,
}) {
  return (
    <Card variant="subtle" padding="10px" className={styles.card}>
      <div className={styles.quickFilters} aria-label="History range filters">
        {options.map((option) => {
          const locked = Boolean(option.locked);
          const isCustom = option.value === 'custom';
          const selected = isCustom
            ? calendarActive || selectedValue === 'custom'
            : !calendarActive && option.value === selectedValue;
          const handleClick = (event) => {
            if (locked) {
              onLockedOptionClick?.(option);
              return;
            }

            if (isCustom) {
              onCalendarClick?.(event.currentTarget);
              return;
            }

            onSelect?.(option.value);
          };

          return (
            <button
              key={option.value}
              type="button"
              data-no-press="true"
              className={[styles.filterButton, selected ? styles.filterButtonActive : '']
                .filter(Boolean)
                .join(' ')}
              onClick={handleClick}
              aria-pressed={selected}
              title={isCustom ? 'Choose custom range' : option.label}
            >
              {isCustom ? (
                <CalendarIcon size={15} strokeWidth={2.35} aria-hidden="true" />
              ) : (
                <span>{option.label}</span>
              )}
              {locked ? <span className={styles.lockedDot} aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>
    </Card>
  );
}
