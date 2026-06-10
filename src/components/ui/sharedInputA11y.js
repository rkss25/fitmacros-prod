export function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export function buildDescribedBy(...ids) {
  return ids.filter(Boolean).join(' ') || undefined;
}

export function getControlA11yProps({
  describedBy,
  helperId,
  errorId,
  invalid = false,
  ariaLabel,
} = {}) {
  return {
    ...(ariaLabel ? { 'aria-label': ariaLabel } : {}),
    ...(invalid ? { 'aria-invalid': 'true' } : {}),
    'aria-describedby': buildDescribedBy(describedBy, helperId, errorId),
  };
}
