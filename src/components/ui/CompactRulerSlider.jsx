import { useEffect, useId, useMemo, useRef, useState } from 'react';

import styles from './CompactRulerSlider.module.css';

function clampNumber(value, min, max, fallback = min) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(max, Math.max(min, numeric));
}

function roundToStep(value, step = 1) {
  const numericStep = Number(step) || 1;
  return Math.round(Number(value || 0) / numericStep) * numericStep;
}

export default function CompactRulerSlider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  suffix = '',
  minorStep = step,
  majorStep = 10,
  pixelsPerUnit = 7,
  onChange,
}) {
  const controlId = `compact-ruler-${useId().replace(/:/g, '')}`;
  const safeValue = clampNumber(value, min, max, min);
  const [draftValue, setDraftValue] = useState(String(safeValue));
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({ active: false, startX: 0, startValue: safeValue });

  useEffect(() => {
    setDraftValue(String(safeValue));
  }, [safeValue]);

  const rulerTicks = useMemo(() => {
    const ticks = [];
    const resolvedMinorStep = Number(minorStep) || step || 1;
    const resolvedMajorStep = Number(majorStep) || resolvedMinorStep;
    const firstTick = Math.ceil(min / resolvedMinorStep) * resolvedMinorStep;
    const majorRemainderAllowance = Math.max(0.0001, resolvedMinorStep / 10);

    for (let tickValue = firstTick; tickValue <= max; tickValue += resolvedMinorStep) {
      const roundedTickValue = Math.round(tickValue * 100) / 100;
      const offsetPx = (roundedTickValue - safeValue) * pixelsPerUnit;
      const isMajor = Math.abs(roundedTickValue % resolvedMajorStep) < majorRemainderAllowance;
      const isCenter = Math.abs(roundedTickValue - safeValue) < 0.0001;
      ticks.push({ value: roundedTickValue, offsetPx, isMajor, isCenter });
    }

    return ticks;
  }, [max, min, majorStep, minorStep, pixelsPerUnit, safeValue, step]);

  function commit(nextValue) {
    const numeric = clampNumber(roundToStep(nextValue, step), min, max, safeValue);
    onChange?.(numeric);
    setDraftValue(String(numeric));
  }

  function handleDraftChange(nextRawValue) {
    const sanitized = String(nextRawValue || '').replace(/[^\d.-]/g, '');
    setDraftValue(sanitized);
    if (!sanitized || sanitized === '-' || sanitized === '.') return;
    const numeric = Number(sanitized);
    if (Number.isFinite(numeric)) {
      onChange?.(clampNumber(roundToStep(numeric, step), min, max, safeValue));
    }
  }

  function nudgeValue(direction) {
    commit(safeValue + direction * step);
  }

  function beginDrag(clientX) {
    dragRef.current = { active: true, startX: clientX, startValue: safeValue };
    setIsDragging(true);
  }

  function updateFromClientX(clientX) {
    if (!dragRef.current.active) return;
    const deltaX = clientX - dragRef.current.startX;
    commit(dragRef.current.startValue - deltaX / pixelsPerUnit);
  }

  function endDrag() {
    dragRef.current.active = false;
    setIsDragging(false);
  }

  useEffect(() => {
    function handlePointerMove(event) {
      updateFromClientX(event.clientX);
    }

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    };
  });

  const valueText = `${safeValue}${suffix ? ` ${suffix}` : ''}`;

  return (
    <div className={styles.sliderShell}>
      <div className={styles.topRow}>
        {label ? <label className={styles.label} htmlFor={`${controlId}-value`}>{label}</label> : null}
        <label className={styles.valueWrap} htmlFor={`${controlId}-value`}>
          <input
            id={`${controlId}-value`}
            name={`${controlId}-value`}
            inputMode="decimal"
            value={draftValue}
            onChange={(event) => handleDraftChange(event.target.value)}
            onBlur={() => commit(draftValue)}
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
            aria-label={label ? `Adjust ${label}` : 'Adjust value'}
          />
          {suffix ? <span className={styles.valueSuffix}>{suffix}</span> : null}
        </label>
      </div>

      <div
        className={[styles.trackShell, isDragging ? styles.trackShellDragging : ''].filter(Boolean).join(' ')}
        role="slider"
        tabIndex={0}
        aria-label={label ? `Adjust ${label}` : 'Adjust value'}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={safeValue}
        aria-valuetext={valueText}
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
                style={{ '--compact-ruler-tick-x': `${tick.offsetPx}px` }}
              >
                {tick.isMajor ? <span className={styles.rulerLabel}>{Math.round(tick.value)}</span> : null}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
