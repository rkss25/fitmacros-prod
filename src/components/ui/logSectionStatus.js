export function getLogSectionItemCountStatus(count, {
  loading = false,
  loadingLabel = 'Loading',
  emptyLabel = 'Empty',
  singularLabel = 'item',
  pluralLabel = 'items',
} = {}) {
  if (loading) {
    return loadingLabel;
  }

  const normalizedCount = Number(count || 0);

  if (normalizedCount <= 0) {
    return emptyLabel;
  }

  return `${normalizedCount} ${normalizedCount === 1 ? singularLabel : pluralLabel}`;
}
