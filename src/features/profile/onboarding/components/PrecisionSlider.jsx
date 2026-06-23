import { useEffect, useId, useMemo, useRef, useState } from 'react';

import { getControlA11yProps } from '../../../../components/ui/sharedInputA11y';
import { clampNumber, parseNumber, roundToStep } from '../utils';

import styles from './PrecisionSlider.module.css';

const RULER_CONFIG_BY_SUFFIX = {
  cm: { minorStep: 1, majorStep: 10, pixelsPerUnit: 7 },
  kg: { minorStep: 5, majorStep: 20, pixelsPerUnit: 4 },
  lb: { minorStep: 10, majorStep: 50, pixelsPerUnit: 4 / 2.2046226218 },
  g: { minorStep: 10, majorStep: 50, pixelsPerUnit: 2.4 },
  kcal: { minorStep: 100, majorStep: 500, pixelsPerUnit: 0.32 },
};

export default function PrecisionSlider({
  min,
  max,
  step,
  center,
  value,
  suffix,
  onChange,
  minorStep,
  majorStep,
  pixelsPerUnit,
  helperId,
  errorId,
  invalid = false,
  disabled = false,
}) {
  const controlId = `precision-slider-${useId().replace(/:/g, '')}`;
  const safeFallback = clampNumber(parseNumber(center, min), min, max);
  const safeValue = clampNumber(parseNumber(value, safeFallback), min, max);
  const [draftValue, setDraftValue] = useState(String(safeValue));
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ active: false, startX: 0, startValue: safeValue });

  useEffect(() => {
    setDraftValue(String(safeValue));
  }, [safeValue]);

  const rulerConfig = RULER_CONFIG_BY_SUFFIX[suffix] || RULER_CONFIG_BY_SUFFIX.kg;
  const resolvedMinorStep = minorStep || rulerConfig.minorStep;
  const resolvedMajorStep = majorStep || rulerConfig.majorStep;
  const resolvedPixelsPerUnit = pixelsPerUnit || rulerConfig.pixelsPerUnit;

  const rulerTicks = useMemo(() => {
    const ticks = [];
    const firstTick = Math.ceil(min / resolvedMinorStep) * resolvedMinorStep;
    const majorRemainderAllowance = Math.max(0.0001, resolvedMinorStep / 10);

    for (let tickValue = firstTick; tickValue <= max; tickValue += resolvedMinorStep) {
      const roundedTickValue = Math.round(tickValue * 100) / 100;
      const offsetPx = (roundedTickValue - safeValue) * resolvedPixelsPerUnit;
      const isMajor = Math.abs(roundedTickValue % resolvedMajorStep) < majorRemainderAllowance;
      const isCenter = Math.abs(roundedTickValue - safeValue) < 0.0001;

      ticks.push({ value: roundedTickValue, offsetPx, isMajor, isCenter });
    }

    return ticks;
  }, [max, min, resolvedMajorStep, resolvedMinorStep, resolvedPixelsPerUnit, safeValue]);

  function commitDraft(nextRawValue) {
    const numeric = clampNumber(roundToStep(parseNumber(nextRawValue, safeFallback), step), min, max);
    if (disabled) return;
    onChange(numeric);
    setDraftValue(String(numeric));
  }

  function handleDraftChange(nextRawValue) {
    if (disabled) return;
    const sanitized = nextRawValue.replace(/[^\d.-]/g, '');
    setDraftValue(sanitized);
    if (!sanitized || sanitized === '-' || sanitized === '.') return;
    const numeric = Number(sanitized);
    if (Number.isFinite(numeric)) {
      onChange(clampNumber(roundToStep(numeric, step), min, max));
    }
  }

  function updateFromClientX(clientX) {
    if (disabled || !dragRef.current.active) return;
    const deltaX = clientX - dragRef.current.startX;
    const nextValue = clampNumber(
      roundToStep(dragRef.current.startValue - deltaX / resolvedPixelsPerUnit, step),
      min,
      max
    );
    onChange(nextValue);
  }

  function beginDrag(clientX) {
    if (disabled) return;
    dragRef.current = { active: true, startX: clientX, startValue: safeValue };
    setIsDragging(true);
  }

  function endDrag() {
    dragRef.current.active = false;
    setIsDragging(false);
  }

  useEffect(() => {
    function handlePointerMove(event) {
      updateFromClientX(event.clientX);
    }

    function handlePointerUp() {
      endDrag();
    }

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  });

  function nudgeValue(direction) {
    if (disabled) return;
    onChange(clampNumber(roundToStep(safeValue + direction * step, step), min, max));
  }

  return (
    <div className={styles.sliderShell}>
      <label className={styles.valueWrap} htmlFor={`${controlId}-value`}>
        <input
          id={`${controlId}-value`}
          name={`${controlId}-value`}
          inputMode="decimal"
          value={draftValue}
          onChange={(event) => handleDraftChange(event.target.value)}
          onBlur={() => commitDraft(draftValue)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur();
            if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
              event.preventDefault();
              nudgeValue(-1);
            }
            if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
              event.preventDefault();
              nudgeValue(1);
            }
          }}
          className={styles.valueInput}
          disabled={disabled}
          autoComplete="off"
          spellCheck="false"
          {...getControlA11yProps({
            helperId,
            errorId,
            invalid,
            ariaLabel: `Enter ${suffix || 'value'} value`,
          })}
        />
        <span className={styles.valueSuffix}>{suffix}</span>
      </label>

      <div
        className={[styles.trackShell, isDragging ? styles.trackShellDragging : ''].filter(Boolean).join(' ')}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled ? 'true' : undefined}
        aria-label={`Adjust ${suffix || 'value'}`}
        aria-describedby={helperId}
        aria-invalid={invalid ? 'true' : undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={safeValue}
        aria-valuetext={`${safeValue}${suffix ? ` ${suffix}` : ''}`}
        onPointerDown={(event) => {
          event.preventDefault();
          beginDrag(event.clientX);
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
            event.preventDefault();
            nudgeValue(-1);
          }
          if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
            event.preventDefault();
            nudgeValue(1);
          }
        }}
      >
        <div className={styles.centerMarker} aria-hidden="true" />
        <div className={styles.rulerViewport} aria-hidden="true">
          {rulerTicks.map((tick) => {
            const tickClassName = [
              styles.rulerTick,
              tick.isMajor ? styles.rulerTickMajor : styles.rulerTickMinor,
              tick.isCenter ? styles.rulerTickCenter : '',
            ].filter(Boolean).join(' ');

            return (
              <span
                key={tick.value}
                className={tickClassName}
                style={{ '--ruler-tick-x': `${tick.offsetPx}px` }}
              >
                {tick.isMajor ? <span className={styles.rulerLabel}>{Math.round(tick.value)}{suffix}</span> : null}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
