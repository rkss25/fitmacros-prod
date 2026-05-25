import Card from '../../../components/ui/Card';
import { appIcons } from '../../../components/ui/appIcons';

import styles from './HistoryQuickFilterCard.module.css';

const CalendarIcon = appIcons.controls.calendar;

export default function HistoryQuickFilterCard({
  options = [],
  selectedValue = '7',
  onSelect,
  onLockedOptionClick,
  calendarActive = false,
  onCalendarClick,
}) {
  return (
    <Card variant="subtle" padding="10px" className={styles.card}>
      <div className={styles.quickFilters} aria-label="History range filters">
        {options.map((option) => {
          const locked = Boolean(option.locked);
          const isCustom = option.value === 'custom';
          const selected = isCustom
            ? false
            : !calendarActive && option.value === selectedValue;

          if (isCustom) {
            const customSelected = calendarActive;

            return (
              <button
                key={option.value}
                type="button"
                data-no-press="true"
                className={[styles.filterButton, customSelected ? styles.filterButtonActive : '']
                  .filter(Boolean)
                  .join(' ')}
                onClick={(event) => {
                  onCalendarClick?.(event.currentTarget);
                }}
                aria-label="Open custom range"
                aria-pressed={customSelected}
                title="Custom Range"
              >
                <CalendarIcon size={15} strokeWidth={2.35} aria-hidden="true" />
              </button>
            );
          }

          const handleClick = () => {
            if (locked) {
              onLockedOptionClick?.(option);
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
              title={option.label}
            >
              <span>{option.label}</span>
              {locked ? <span className={styles.lockedDot} aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>
    </Card>
  );
}
