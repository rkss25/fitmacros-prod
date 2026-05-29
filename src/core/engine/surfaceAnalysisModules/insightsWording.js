function toSafeNumber(value, fallback = 0) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function pluralizeDays(count) {
  return count === 1 ? 'day' : 'days';
}

function normalizeConfidence(value = '') {
  const normalized = String(value || '').trim().toLowerCase();
  if (['high', 'medium', 'low', 'none'].includes(normalized)) return normalized;
  return 'medium';
}

function formatIsoDateLabel(value = '') {
  const normalized = String(value || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) return normalized;

  const date = new Date(`${normalized}T00:00:00`);
  if (Number.isNaN(date.getTime())) return normalized;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function buildRangeLabel(rangeContext = {}) {
  const explicitLabel = String(rangeContext?.rangeLabel || '').trim();
  if (explicitLabel) return explicitLabel;

  const start = String(rangeContext?.startDate || rangeContext?.requestedStartDate || '').trim();
  const end = String(rangeContext?.endDate || rangeContext?.requestedEndDate || '').trim();
  if (!start && !end) return 'this range';
  if (!end || start === end) return formatIsoDateLabel(start);
  if (!start) return formatIsoDateLabel(end);

  return `${formatIsoDateLabel(start)}–${formatIsoDateLabel(end)}`;
}

function buildCoveragePhrase({ loggedDays = 0, totalDays = 0, skippedDays = 0 } = {}) {
  if (!totalDays) return 'no days are available yet';
  if (loggedDays === totalDays) {
    return `${loggedDays} of ${totalDays} ${pluralizeDays(totalDays)} were logged`;
  }
  return `${loggedDays} of ${totalDays} ${pluralizeDays(totalDays)} were logged${skippedDays > 0 ? `, with ${skippedDays} missing` : ''}`;
}

function buildConfidenceSentence({ confidence = 'medium', loggedDays = 0, totalDays = 0 } = {}) {
  if (!loggedDays || !totalDays) {
    return 'There is not enough logged data to make the read reliable yet.';
  }

  if (confidence === 'high') {
    return 'That makes the signal reliable enough to act on.';
  }

  if (confidence === 'medium') {
    return 'That makes the read useful, but it should stay a little conditional.';
  }

  if (confidence === 'low') {
    return 'Confidence is low, so treat this as an early signal rather than a firm pattern.';
  }

  return 'Confidence is not available yet.';
}

export function buildInsightsWordingContext(rangeContext = {}) {
  const loggedDays = Math.max(Math.round(toSafeNumber(rangeContext?.loggedDays ?? rangeContext?.loggedDayCount, 0)), 0);
  const totalDays = Math.max(Math.round(toSafeNumber(rangeContext?.totalDays, 0)), 0);
  const skippedDays = Math.max(Math.round(toSafeNumber(rangeContext?.skippedDays, Math.max(totalDays - loggedDays, 0))), 0);
  const coverage = Math.max(Math.round(toSafeNumber(rangeContext?.coverage ?? rangeContext?.coveragePercent, 0)), 0);
  const confidence = normalizeConfidence(rangeContext?.confidence);
  const rangeLabel = buildRangeLabel(rangeContext);
  const coveragePhrase = buildCoveragePhrase({ loggedDays, totalDays, skippedDays });
  const confidenceSentence = buildConfidenceSentence({ confidence, loggedDays, totalDays });
  const loggedDaysPhrase = `${loggedDays} logged ${pluralizeDays(loggedDays)}`;
  const analysedPhrase = `${loggedDays} ${pluralizeDays(loggedDays)} analysed`;
  const missingPhrase = skippedDays > 0 ? `${skippedDays} missing ${pluralizeDays(skippedDays)}` : 'no missing days';
  const evidenceSentence = `${rangeLabel}: ${coveragePhrase}. ${confidenceSentence}`;
  const conciseEvidence = `${rangeLabel}: ${coveragePhrase}.`;

  return {
    rangeLabel,
    loggedDays,
    totalDays,
    skippedDays,
    coverage,
    confidence,
    loggedDaysPhrase,
    analysedPhrase,
    missingPhrase,
    coveragePhrase,
    confidenceSentence,
    evidenceSentence,
    conciseEvidence,
    headerPrefix: `${rangeLabel} · ${analysedPhrase}${skippedDays > 0 ? `, ${missingPhrase}` : ''}`,
    shouldUseCautiousLanguage: confidence === 'low' || loggedDays < 3 || coverage < 40,
    shouldMentionConfidence: confidence !== 'high' || skippedDays > 0,
  };
}

export function joinInsightSentences(...parts) {
  return parts
    .flat()
    .map((part) => String(part || '').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}
