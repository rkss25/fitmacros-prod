import Card from './Card';
import TapFeedbackButton from './TapFeedbackButton';
import { appIcons } from './appIcons';

import styles from './RangeQuickFilterBar.module.css';

const DefaultCustomIcon = appIcons.controls.calendar;
const PremiumLockIcon = appIcons.premium.lock;

export default function RangeQuickFilterBar({
  options = [],
  selectedValue = '',
  onSelect = null,
  onLockedOptionClick = null,
  customValue = 'custom',
  customActive = false,
  onCustomClick = null,
  customIcon: CustomIcon = DefaultCustomIcon,
  customTitle = 'Custom Range',
  customAriaLabel = 'Open custom range',
  ariaLabel = 'Range filters',
  className = '',
  gridColumns = '',
}) {
  const columns = gridColumns || `repeat(${Math.max(options.length, 1)}, minmax(0, 1fr))`;
  const activeIndex = Math.max(0, options.findIndex((option) => {
    const isCustom = option.value === customValue;
    return isCustom ? customActive : !customActive && option.value === selectedValue;
  }));
  const hasActiveSelection = options.some((option) => {
    const isCustom = option.value === customValue;
    return isCustom ? customActive : !customActive && option.value === selectedValue;
  });

  return (
    <Card variant="subtle" padding="10px" className={[styles.card, className].filter(Boolean).join(' ')}>
      <div
        className={styles.quickFilters}
        style={{
          '--range-quick-filter-columns': columns,
          '--range-quick-filter-active-index': activeIndex,
          '--range-quick-filter-count': Math.max(options.length, 1),
        }}
        aria-label={ariaLabel}
      >
        <span
          className={[
            styles.selectionIndicator,
            hasActiveSelection ? styles.selectionIndicatorVisible : '',
          ].filter(Boolean).join(' ')}
          aria-hidden="true"
        />
        {options.map((option) => {
          const locked = Boolean(option.locked);
          const isCustom = option.value === customValue;
          const selected = isCustom ? customActive : !customActive && option.value === selectedValue;

          function handleClick(event) {
            if (locked) {
              onLockedOptionClick?.(option);
              return;
            }

            if (isCustom) {
              onCustomClick?.(event.currentTarget, option);
              return;
            }

            onSelect?.(option.value, option);
          }

          return (
            <TapFeedbackButton
              key={option.value}
              type="button"
              noPressEffect
              className={[styles.filterButton, selected ? styles.filterButtonActive : '']
                .filter(Boolean)
                .join(' ')}
              onClick={handleClick}
              data-selection-key={option.value}
              data-selection-active={selected ? 'true' : 'false'}
              aria-label={isCustom ? customAriaLabel : option.ariaLabel || `Show ${option.label}`}
              aria-pressed={selected}
              title={isCustom ? customTitle : option.title || option.label}
              disabled={Boolean(option.disabled)}
            >
              {isCustom ? (
                <CustomIcon size={15} strokeWidth={2.35} aria-hidden="true" />
              ) : (
                <span>{option.label}</span>
              )}
              {locked ? (
                <span className={styles.lockedIcon} aria-hidden="true">
                  <PremiumLockIcon size={10} strokeWidth={3} />
                </span>
              ) : null}
            </TapFeedbackButton>
          );
        })}
      </div>
    </Card>
  );
}
