import ActionMenu from '../../../components/ui/ActionMenu';
import Card from '../../../components/ui/Card';
import { appIcons } from '../../../components/ui/appIcons';

import styles from './HistoryQuickFilterCard.module.css';

const CalendarIcon = appIcons.controls.calendar;
const MenuIcon = appIcons.history.menu;
const AdjustmentIcon = appIcons.history.adjustment;

export default function HistoryQuickFilterCard({
  options = [],
  selectedValue = '7',
  onSelect,
  onLockedOptionClick,
  calendarActive = false,
  actionsOpen = false,
  onActionsOpenChange,
  onActionsTriggerClick,
  onCustomRangeSelect,
  adjustmentDisabled = false,
  onAdjustmentSelect,
}) {
  return (
    <Card variant="subtle" padding="10px" className={styles.card}>
      <div className={styles.quickFilters} aria-label="History range filters">
        {options.map((option) => {
          const locked = Boolean(option.locked);
          const isCustom = option.value === 'custom';
          const selected = isCustom
            ? calendarActive || selectedValue === 'custom' || actionsOpen
            : !calendarActive && option.value === selectedValue;

          if (isCustom) {
            return (
              <div key={option.value} className={styles.filterActionWrap}>
                <ActionMenu
                  open={actionsOpen}
                  onOpenChange={onActionsOpenChange}
                  triggerTitle="Open history range actions"
                  panelWidth={224}
                  align="right"
                  renderTrigger={({ open, toggle, title: triggerTitle }) => (
                    <button
                      type="button"
                      data-no-press="true"
                      className={[styles.filterButton, selected ? styles.filterButtonActive : '']
                        .filter(Boolean)
                        .join(' ')}
                      onClick={(event) => {
                        onActionsTriggerClick?.(event.currentTarget);
                        toggle();
                      }}
                      aria-label={triggerTitle}
                      aria-haspopup="menu"
                      aria-expanded={open}
                      aria-pressed={selected}
                      title={triggerTitle}
                    >
                      <MenuIcon size={15} strokeWidth={2.35} aria-hidden="true" />
                    </button>
                  )}
                  items={[
                    {
                      key: 'custom-range',
                      icon: CalendarIcon,
                      label: 'Custom Range',
                      onSelect: onCustomRangeSelect,
                    },
                    {
                      key: 'adjust-history-day',
                      icon: AdjustmentIcon,
                      label: 'Adjustment',
                      disabled: adjustmentDisabled,
                      onSelect: onAdjustmentSelect,
                    },
                  ]}
                />
              </div>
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
