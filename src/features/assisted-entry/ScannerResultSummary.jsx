import styles from './ScannerResultSummary.module.css';

export default function ScannerResultSummary({ result }) {
  const title = readResultTitle(result);
  const calories = formatCalories(readNumeric(result, ['kcal', 'calories'], ['totals', 'calories']));
  const protein = formatMacro(readNumeric(result, ['proteinG', 'protein'], ['totals', 'protein']));
  const carbs = formatMacro(readNumeric(result, ['carbsG', 'carbs'], ['totals', 'carbs']));
  const fat = formatMacro(readNumeric(result, ['fatG', 'fat'], ['totals', 'fat']));

  return (
    <span className={styles.summary} aria-label={`${title}. ${calories} calories, ${protein} protein, ${carbs} carbs, ${fat} fat.`}>
      <span className={styles.title}>{title}</span>
      <span className={styles.macros}>
        {calories} kcal · {protein} P · {carbs} C · {fat} F
      </span>
    </span>
  );
}

function readResultTitle(result = {}) {
  const title = [
    result?.name,
    result?.estimatedFoodName,
    result?.productName,
    result?.foods?.[0]?.name,
  ]
    .map((value) => String(value || '').trim())
    .find(Boolean);

  return formatScannerResultTitle(title || 'Scanned item');
}

function formatScannerResultTitle(value) {
  const normalized = String(value || '').trim().replace(/\s+/g, ' ');
  if (!normalized) return 'Scanned item';

  return normalized
    .split(' ')
    .map((word) => {
      if (!/[A-Za-z]/.test(word)) return word;
      if (/[A-Z]/.test(word.slice(1)) && /[a-z]/.test(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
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
