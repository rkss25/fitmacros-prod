const CONFIDENCE_SCORE_BY_LABEL = Object.freeze({
  high: 85,
  moderate: 65,
  medium: 65,
  low: 40,
  very_low: 20,
  none: 0,
});

const SEVERITY_LABELS = Object.freeze(['critical', 'warning', 'caution', 'info', 'good', 'positive', 'neutral']);
const DATA_QUALITY_LABELS = Object.freeze(['strong', 'good', 'limited', 'weak', 'none']);

export function toFiniteEvidenceNumber(value, fallback = null) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

export function clampEvidenceScore(value, fallback = 0) {
  const numeric = toFiniteEvidenceNumber(value, fallback);
  return Math.min(Math.max(Number(numeric || 0), 0), 100);
}

export function normalizeEvidenceList(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }
  if (value) {
    return [value];
  }
  return [];
}

export function normalizeBrainConfidence(confidence, fallback = 'moderate') {
  if (typeof confidence === 'number') {
    if (confidence >= 80) return 'high';
    if (confidence >= 60) return 'moderate';
    if (confidence >= 35) return 'low';
    if (confidence > 0) return 'very_low';
    return 'none';
  }

  const label = String(confidence || '').trim().toLowerCase();
  if (label === 'medium') return 'moderate';
  if (Object.prototype.hasOwnProperty.call(CONFIDENCE_SCORE_BY_LABEL, label)) {
    return label;
  }

  return fallback;
}

export function scoreBrainConfidence(confidence) {
  const label = normalizeBrainConfidence(confidence, 'none');
  return CONFIDENCE_SCORE_BY_LABEL[label] ?? 0;
}

export function normalizeBrainSeverity(severity, fallback = 'info') {
  const label = String(severity || '').trim().toLowerCase();
  return SEVERITY_LABELS.includes(label) ? label : fallback;
}

export function getDataQualityLabelFromScore(score) {
  const normalized = clampEvidenceScore(score, 0);
  if (normalized >= 80) return 'strong';
  if (normalized >= 60) return 'good';
  if (normalized >= 35) return 'limited';
  if (normalized > 0) return 'weak';
  return 'none';
}

export function normalizeBrainDataQualityLabel(label, score = null) {
  const normalized = String(label || '').trim().toLowerCase();
  if (DATA_QUALITY_LABELS.includes(normalized)) {
    return normalized;
  }

  if (score !== null && score !== undefined) {
    return getDataQualityLabelFromScore(score);
  }

  return 'none';
}

export function buildBrainDataQualityFromCoverage({ coverage = null, hasWeightTrend = null, reasons = [] } = {}) {
  const coverageScore = toFiniteEvidenceNumber(coverage, null);
  const safeReasons = normalizeEvidenceList(reasons);

  let score = coverageScore === null ? 0 : clampEvidenceScore(coverageScore, 0);
  if (hasWeightTrend === false) {
    score = Math.min(score, 55);
    safeReasons.push('weight_trend_missing');
  }
  if (coverageScore !== null && coverageScore < 35) {
    safeReasons.push('low_logging_coverage');
  }
  if (coverageScore !== null && coverageScore < 20) {
    safeReasons.push('very_low_logging_coverage');
  }

  return {
    score,
    label: getDataQualityLabelFromScore(score),
    coverage: coverageScore,
    hasWeightTrend,
    reasons: Array.from(new Set(safeReasons)),
  };
}
