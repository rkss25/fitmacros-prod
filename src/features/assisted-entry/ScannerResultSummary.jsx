import { getScannerResultDisplayName } from './scannerResultMapping';

import styles from './ScannerResultSummary.module.css';

export default function ScannerResultSummary({ result }) {
  const title = readResultTitle(result);
  const calories = formatCalories(readNumeric(result, ['kcal', 'calories'], ['totals', 'calories']));
  const protein = formatMacro(readNumeric(result, ['proteinG', 'protein'], ['totals', 'protein']));
  const carbs = formatMacro(readNumeric(result, ['carbsG', 'carbs'], ['totals', 'carbs']));
  const fat = formatMacro(readNumeric(result, ['fatG', 'fat'], ['totals', 'fat']));
  const summaryLabel = `${title}. ${calories} calories, ${protein} protein, ${carbs} carbs, ${fat} fat.`;

  return (
    <span className={styles.summary} aria-label={summaryLabel}>
      <span className={styles.title}>{title}</span>
      <span className={styles.metrics} aria-hidden="true">
        <MetricCard value={calories} label="Calories" unit="kcal" />
        <MetricCard value={protein} label="Protein" />
        <MetricCard value={carbs} label="Carbs" />
        <MetricCard value={fat} label="Fat" />
      </span>
    </span>
  );
}

function MetricCard({ value, label, unit = '' }) {
  return (
    <span className={styles.metricCard}>
      <span className={styles.metricValue}>{value}</span>
      <span className={styles.metricLabel}>{unit || label}</span>
    </span>
  );
}

function readResultTitle(result = {}) {
  return getScannerResultDisplayName(result || {});
}

function readNumeric(result = {}, directKeys = [], nestedPath = []) {
  for (const key of directKeys) {
    const value = Number(result?.[key]);
    if (Number.isFinite(value)) return value;
  }

  const [parent, child] = nestedPath;
  const nestedValue = Number(result?.[parent]?.[child]);
  return Number.isFinite(nestedValue) ? nestedValue : 0;
}

function formatCalories(value) {
  const calories = Number(value);
  if (!Number.isFinite(calories)) return '0';
  return String(Math.round(Math.max(0, calories)));
}

function formatMacro(value) {
  const macro = Number(value);
  if (!Number.isFinite(macro)) return '0g';
  const rounded = Math.round(Math.max(0, macro) * 10) / 10;
  return `${Number.isInteger(rounded) ? Math.round(rounded) : rounded}g`;
}
