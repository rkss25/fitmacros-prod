export function getAnalysisStateLabel({ tone = 'neutral', statusLabel = '' } = {}) {
  if (statusLabel) {
    return statusLabel;
  }

  if (tone === 'positive') {
    return 'On track';
  }

  if (tone === 'warning') {
    return 'Warning';
  }

  if (tone === 'info') {
    return 'Info';
  }

  return 'Neutral';
}

export function getAnalysisState({ statusLabel = '', tone = 'neutral', insightId = '' } = {}) {
  const normalizedStatus = normalize(statusLabel);
  const normalizedTone = normalize(tone);
  const normalizedId = normalize(insightId);

  if (!normalizedStatus) {
    if (normalizedId.includes('consistency')) {
      return 'consistency';
    }

    if (normalizedId.includes('adherence')) {
      return 'adherence';
    }
  }

  if (normalizedStatus) {
    if (['on track', 'on target', 'good', 'stable', 'very close', 'manageable gap', 'manageable'].includes(normalizedStatus)) {
      return 'onTrack';
    }

    if (['closed', 'done', 'down'].includes(normalizedStatus)) {
      return 'closed';
    }

    if (normalizedStatus === 'open') {
      return 'open';
    }

    if (['over', 'poor'].includes(normalizedStatus)) {
      return 'over';
    }

    if (normalizedStatus === 'under') {
      return 'under';
    }

    if (['watch', 'close', 'caution', 'up', 'warning', 'off pace', 'partial', 'aggressive', 'review'].includes(normalizedStatus)) {
      return 'watch';
    }

    if (['info', 'in progress', 'updated'].includes(normalizedStatus)) {
      return 'info';
    }

    if (normalizedStatus === 'holding') {
      return 'watch';
    }

    if (normalizedStatus === 'neutral') {
      return 'neutral';
    }

    return 'neutral';
  }

  if (normalizedTone === 'positive') {
    return 'onTrack';
  }

  if (normalizedTone === 'warning') {
    return 'over';
  }

  if (normalizedTone === 'info') {
    return 'info';
  }

  return 'neutral';
}

function normalize(value) {
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}
