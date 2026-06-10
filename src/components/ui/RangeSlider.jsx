import { useEffect, useId, useRef, useState } from 'react';

import { getControlA11yProps } from './sharedInputA11y';
import styles from './RangeSlider.module.css';

function clampNumber(value, min, max, fallback = min) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(max, Math.max(min, numeric));
}

function formatValue(value, suffix) {
  if (!suffix) return String(value);
  if (suffix === '%') return `${value}%`;
  return `${value} ${suffix}`;
}

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function RangeSlider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  suffix = '',
  onChange,
  density = 'default',
  commitMode = 'live',
  className = '',
  helperId,
  errorId,
  invalid = false,
  disabled = false,
}) {
  const controlId = `range-slider-${useId().replace(/:/g, '')}`;
  const safeValue = clampNumber(value, min, max, min);
  const [draftValue, setDraftValue] = useState(safeValue);
  const draftValueRef = useRef(safeValue);
  const isInteractingRef = useRef(false);
  const lastCommittedRef = useRef(safeValue);
  const denominator = max - min || 1;
  const displayValue = clampNumber(draftValue, min, max, min);
  const progress = ((displayValue - min) / denominator) * 100;
  const shouldCommitOnRelease = commitMode === 'release';

  useEffect(() => {
    if (isInteractingRef.current) return;
    setDraftValue(safeValue);
    draftValueRef.current = safeValue;
    lastCommittedRef.current = safeValue;
  }, [safeValue]);

  function commitValue(nextValue = draftValueRef.current) {
    const normalizedValue = clampNumber(nextValue, min, max, min);
    if (normalizedValue === lastCommittedRef.current) return;
    lastCommittedRef.current = normalizedValue;
    onChange?.(normalizedValue);
  }

  function handleValueChange(event) {
    const nextValue = clampNumber(event.target.value, min, max, min);
    draftValueRef.current = nextValue;
    setDraftValue(nextValue);

    if (!shouldCommitOnRelease) {
      commitValue(nextValue);
    }
  }

  function handlePointerDown(event) {
    isInteractingRef.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function handleCommitEnd() {
    if (!isInteractingRef.current && shouldCommitOnRelease) {
      commitValue();
      return;
    }

    isInteractingRef.current = false;
    if (shouldCommitOnRelease) {
      commitValue();
    }
  }

  function handleKeyUp() {
    if (shouldCommitOnRelease) {
      commitValue();
    }
  }

  return (
    <div
      className={joinClassNames(styles.shell, className)}
      data-density={density}
      style={{ '--range-slider-progress': `${progress}%` }}
    >
      <div className={styles.topRow}>
        {label ? <label className={styles.label} htmlFor={controlId}>{label}</label> : null}
        <div className={styles.value}>{formatValue(displayValue, suffix)}</div>
      </div>

      <input
        id={controlId}
        name={controlId}
        className={styles.input}
        type="range"
        min={min}
        max={max}
        step={step}
        value={displayValue}
        onChange={handleValueChange}
        onPointerDown={handlePointerDown}
        onPointerUp={handleCommitEnd}
        onPointerCancel={handleCommitEnd}
        onBlur={handleCommitEnd}
        onKeyUp={handleKeyUp}
        disabled={disabled}
        {...getControlA11yProps({
          helperId,
          errorId,
          invalid,
          ariaLabel: label ? `Adjust ${label}` : 'Adjust value',
        })}
      />
    </div>
  );
}
