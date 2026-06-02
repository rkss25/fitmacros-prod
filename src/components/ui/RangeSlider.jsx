import { useId } from 'react';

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
  className = '',
}) {
  const controlId = `range-slider-${useId().replace(/:/g, '')}`;
  const safeValue = clampNumber(value, min, max, min);
  const denominator = max - min || 1;
  const progress = ((safeValue - min) / denominator) * 100;

  return (
    <div
      className={joinClassNames(styles.shell, className)}
      data-density={density}
      style={{ '--range-slider-progress': `${progress}%` }}
    >
      <div className={styles.topRow}>
        {label ? <label className={styles.label} htmlFor={controlId}>{label}</label> : null}
        <div className={styles.value}>{formatValue(safeValue, suffix)}</div>
      </div>

      <input
        id={controlId}
        name={controlId}
        className={styles.input}
        type="range"
        min={min}
        max={max}
        step={step}
        value={safeValue}
        onChange={(event) => onChange?.(Number(event.target.value))}
        aria-label={label ? `Adjust ${label}` : 'Adjust value'}
      />
    </div>
  );
}
