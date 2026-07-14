import { useEffect, useId, useMemo, useRef } from 'react';

import { DATE_REEL_ITEM_HEIGHT, clampNumber } from '../utils';
import TapFeedbackButton from '../../../../components/ui/TapFeedbackButton';
import styles from './OnboardingShared.module.css';

const VISIBLE_OFFSETS = [-2, -1, 0, 1, 2];
const DRAG_STEP_THRESHOLD = DATE_REEL_ITEM_HEIGHT * 0.72;
const WHEEL_STEP_THRESHOLD = DATE_REEL_ITEM_HEIGHT * 1.1;
const WHEEL_STEP_INTERVAL_MS = 90;
const DRAG_CLICK_GUARD_PX = 6;

export default function DateSelectField({ label, value, options, onChange }) {
  const controlId = `date-reel-${useId().replace(/:/g, '')}`;
  const selectedIndex = Math.max(
    options.findIndex((option) => String(option.value) === String(value)),
    0
  );
  const selectedIndexRef = useRef(selectedIndex);
  const pointerRef = useRef({
    pointerId: null,
    startY: 0,
    lastY: 0,
    remainder: 0,
    hasDragged: false,
    suppressClick: false,
  });
  const wheelRef = useRef({ remainder: 0, lastStepAt: 0 });

  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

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
    const nextIndex = clampNumber(selectedIndexRef.current + offset, 0, options.length - 1);
    if (nextIndex === selectedIndexRef.current) return;
    selectedIndexRef.current = nextIndex;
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

  function handleWheel(event) {
    event.preventDefault();
    event.stopPropagation();

    const wheelState = wheelRef.current;
    const nextDelta = event.deltaY;
    const directionChanged = Math.sign(nextDelta) !== Math.sign(wheelState.remainder);

    wheelState.remainder = directionChanged ? nextDelta : wheelState.remainder + nextDelta;

    if (Math.abs(wheelState.remainder) < WHEEL_STEP_THRESHOLD) return;

    const now = performance.now();
    if (now - wheelState.lastStepAt < WHEEL_STEP_INTERVAL_MS) return;

    const direction = wheelState.remainder > 0 ? 1 : -1;
    selectByOffset(direction);
    wheelState.remainder -= direction * WHEEL_STEP_THRESHOLD;
    wheelState.lastStepAt = now;
  }

  function handlePointerDown(event) {
    if (!event.isPrimary) return;

    pointerRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      lastY: event.clientY,
      remainder: 0,
      hasDragged: false,
      suppressClick: false,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function handlePointerMove(event) {
    const pointerState = pointerRef.current;
    if (pointerState.pointerId !== event.pointerId) return;

    const totalDelta = pointerState.startY - event.clientY;
    const stepDelta = pointerState.lastY - event.clientY;

    if (!pointerState.hasDragged && Math.abs(totalDelta) < DRAG_CLICK_GUARD_PX) return;

    event.preventDefault();
    pointerState.hasDragged = true;
    pointerState.remainder += stepDelta;
    pointerState.lastY = event.clientY;

    const steps = Math.trunc(pointerState.remainder / DRAG_STEP_THRESHOLD);
    if (!steps) return;

    selectByOffset(steps);
    pointerState.remainder -= steps * DRAG_STEP_THRESHOLD;
  }

  function resetPointer(event) {
    const pointerState = pointerRef.current;
    if (pointerState.pointerId !== event.pointerId) return;

    event.currentTarget.releasePointerCapture?.(event.pointerId);
    pointerRef.current = {
      pointerId: null,
      startY: 0,
      lastY: 0,
      remainder: 0,
      hasDragged: false,
      suppressClick: pointerState.hasDragged,
    };
  }

  function handleOptionClick(event, nextValue) {
    if (pointerRef.current.suppressClick) {
      event.preventDefault();
      event.stopPropagation();
      pointerRef.current.suppressClick = false;
      return;
    }

    onChange(nextValue);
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
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={resetPointer}
        onPointerCancel={resetPointer}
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
            <TapFeedbackButton
              key={key}
              id={`${controlId}-option-${index}`}
              className={[styles.dateReelItem, distanceClass, isActive ? styles.dateReelItemActive : ''].filter(Boolean).join(' ')}
              style={{ '--date-reel-translate-y': translateY }}
              role="option"
              aria-selected={isActive}
              onClick={(event) => handleOptionClick(event, option.value)}
            >
              {option.label}
            </TapFeedbackButton>
          );
        })}
      </div>
    </div>
  );
}
