import { useId, useMemo, useRef } from 'react';

import { DATE_REEL_ITEM_HEIGHT, clampNumber } from '../utils';
import styles from './OnboardingShared.module.css';

const VISIBLE_OFFSETS = [-2, -1, 0, 1, 2];

export default function DateSelectField({ label, value, options, onChange }) {
  const controlId = `date-reel-${useId().replace(/:/g, '')}`;
  const touchRef = useRef({ startY: 0, locked: false });
  const selectedIndex = Math.max(
    options.findIndex((option) => String(option.value) === String(value)),
    0
  );

  const visibleOptions = useMemo(
    () =>
      VISIBLE_OFFSETS.map((offset) => {
        const index = selectedIndex + offset;
        return {
          key: `${label}-${offset}-${options[index]?.value ?? 'empty'}`,
          option: options[index],
          index,
          offset,
          distance: Math.abs(offset),
        };
      }),
    [label, options, selectedIndex]
  );

  function selectByOffset(offset) {
    const nextIndex = clampNumber(selectedIndex + offset, 0, options.length - 1);
    onChange(options[nextIndex].value);
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      selectByOffset(-1);
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      selectByOffset(1);
    }
  }

  return (
    <div className={styles.dateField}>
      <span className={styles.dateLabel}>{label}</span>
      <div
        id={controlId}
        className={styles.dateReel}
        role="listbox"
        tabIndex={0}
        aria-label={label}
        aria-activedescendant={`${controlId}-option-${selectedIndex}`}
        onKeyDown={handleKeyDown}
        onWheel={(event) => {
          selectByOffset(event.deltaY > 0 ? 1 : -1);
        }}
        onTouchStart={(event) => {
          touchRef.current = {
            startY: event.touches[0]?.clientY || 0,
            locked: false,
          };
        }}
        onTouchMove={(event) => {
          const currentY = event.touches[0]?.clientY || 0;
          const deltaY = touchRef.current.startY - currentY;
          if (Math.abs(deltaY) < 14 || touchRef.current.locked) return;
          selectByOffset(deltaY > 0 ? 1 : -1);
          touchRef.current = { startY: currentY, locked: true };
        }}
        onTouchEnd={() => {
          touchRef.current = { startY: 0, locked: false };
        }}
      >
        {visibleOptions.map(({ key, option, index, offset, distance }) => {
          const translateY = `${offset * DATE_REEL_ITEM_HEIGHT}px`;
          const distanceClass = styles[`dateReelDistance${distance}`] || '';
          if (!option) {
            return (
              <span
                key={key}
                className={[styles.dateReelGhost, distanceClass].filter(Boolean).join(' ')}
                style={{ '--date-reel-translate-y': translateY }}
              />
            );
          }

          const isActive = offset === 0;
          return (
            <button
              key={key}
              id={`${controlId}-option-${index}`}
              type="button"
              className={[styles.dateReelItem, distanceClass, isActive ? styles.dateReelItemActive : ''].filter(Boolean).join(' ')}
              style={{ '--date-reel-translate-y': translateY }}
              role="option"
              aria-selected={isActive}
              onClick={() => onChange(option.value)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
