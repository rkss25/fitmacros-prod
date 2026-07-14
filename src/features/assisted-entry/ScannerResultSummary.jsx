import { appIcons } from '../../components/ui/appIcons';
import { getScannerResultDisplayName } from './scannerResultMapping';

import styles from './ScannerResultSummary.module.css';

const METRIC_ITEMS = Object.freeze([
  { tone: 'calories', label: 'Calorie', icon: appIcons.onboarding.plan.calories },
  { tone: 'protein', label: 'Protein', icon: appIcons.onboarding.plan.protein },
  { tone: 'carbs', label: 'Carbs', icon: appIcons.onboarding.plan.carbs },
  { tone: 'fat', label: 'Fat', icon: appIcons.onboarding.plan.fat },
]);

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
        <MetricCard value={calories} {...METRIC_ITEMS[0]} />
        <MetricCard value={protein} {...METRIC_ITEMS[1]} />
        <MetricCard value={carbs} {...METRIC_ITEMS[2]} />
        <MetricCard value={fat} {...METRIC_ITEMS[3]} />
      </span>
    </span>
  );
}

function MetricCard({ value, label, icon: Icon, tone }) {
  return (
    <span className={styles.metricCard} data-tone={tone}>
      <span className={`${styles.metricCorner} ${styles.metricCornerTopLeft}`} aria-hidden="true" />
      <span className={`${styles.metricCorner} ${styles.metricCornerTopRight}`} aria-hidden="true" />
      <span className={`${styles.metricCorner} ${styles.metricCornerBottomLeft}`} aria-hidden="true" />
      <span className={`${styles.metricCorner} ${styles.metricCornerBottomRight}`} aria-hidden="true" />
      <span className={styles.metricIcon} aria-hidden="true">
        <Icon size={14} strokeWidth={2.2} />
      </span>
      <span className={styles.metricValue}>{value}</span>
      <span className={styles.metricLabel}>{label}</span>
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
