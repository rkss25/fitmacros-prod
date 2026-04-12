// ─── Shared metric status vocabulary ────────────────────────────────────────
// Single source of truth for status labels and badge styling across all
// dashboard surfaces: hero cards, highlight widgets, and guidance badges.
// This replaces the previously fragmented getCalorieTone / getHighlightProgressTone.

export function getMetricStatus({ actual = 0, target = 0 } = {}) {
  const safeActual = Number(actual || 0);
  const safeTarget = Number(target || 0);

  if (safeTarget <= 0) {
    return {
      label: 'No data',
      color: 'var(--text-muted)',
      background: 'color-mix(in srgb, var(--text) 6%, transparent)',
      borderColor: 'color-mix(in srgb, var(--text-muted-ui) 18%, var(--divider))',
    };
  }

  if (safeActual > safeTarget) {
    return {
      label: 'Over',
      color: 'var(--danger, #dc2626)',
      background: 'color-mix(in srgb, var(--danger, #dc2626) 12%, transparent)',
      borderColor: 'color-mix(in srgb, var(--danger, #dc2626) 18%, var(--divider))',
    };
  }

  const deviation = safeTarget > 0 ? Math.abs(safeActual - safeTarget) / safeTarget : 0;

  if (deviation <= 0.05) {
    return {
      label: 'On target',
      color: 'var(--success, #16a34a)',
      background: 'color-mix(in srgb, var(--success, #16a34a) 12%, transparent)',
      borderColor: 'color-mix(in srgb, var(--success, #16a34a) 18%, var(--divider))',
    };
  }

  if (deviation <= 0.15) {
    return {
      label: 'Close',
      color: 'var(--warning, #ca8a04)',
      background: 'color-mix(in srgb, var(--warning, #ca8a04) 12%, transparent)',
      borderColor: 'color-mix(in srgb, var(--warning, #ca8a04) 18%, var(--divider))',
    };
  }

  return {
    label: 'Under',
    color: 'var(--warning, #ca8a04)',
    background: 'color-mix(in srgb, var(--warning, #ca8a04) 12%, transparent)',
    borderColor: 'color-mix(in srgb, var(--warning, #ca8a04) 18%, var(--divider))',
  };
}
