import Card from '../../../components/ui/Card';

import styles from './HistoryDayRail.module.css';

export default function HistoryDayRail({
  days = [],
  selectedDayId = 'all',
  onSelectDay,
}) {
  return (
    <Card variant="subtle" padding="10px" className={styles.card}>
      <div className={styles.rail} aria-label="History day filter">
        <DayButton
          label="All"
          selected={selectedDayId === 'all'}
          onClick={() => onSelectDay?.('all')}
        />
        {days.map((day) => {
          const dateParts = getDateParts(day.dayId);
          return (
            <DayButton
              key={day.dayId}
              label={dateParts.day}
              subLabel={dateParts.month}
              selected={selectedDayId === day.dayId}
              onClick={() => onSelectDay?.(day.dayId)}
            />
          );
        })}
      </div>
    </Card>
  );
}

function DayButton({ label, subLabel = '', selected = false, onClick }) {
  return (
    <button
      type="button"
      data-no-press="true"
      className={[styles.dayButton, selected ? styles.dayButtonActive : '']
        .filter(Boolean)
        .join(' ')}
      onClick={onClick}
      aria-pressed={selected}
    >
      <span className={styles.dayNumber}>{label}</span>
      {subLabel ? <span className={styles.dayMonth}>{subLabel}</span> : null}
    </button>
  );
}

function getDateParts(dayId) {
  const date = new Date(`${dayId}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return { day: String(dayId || '').slice(-2) || '—', month: '' };
  }

  return {
    day: date.toLocaleDateString('en-US', { day: '2-digit' }),
    month: date.toLocaleDateString('en-US', { month: 'short' }),
  };
}
