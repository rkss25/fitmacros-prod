export type PreviewRovingTabKey =
  | 'ArrowRight'
  | 'ArrowDown'
  | 'ArrowLeft'
  | 'ArrowUp'
  | 'Home'
  | 'End';

export function resolvePreviewRovingTabIndex(
  selectedIndex: number,
  disabled: ReadonlyArray<boolean>,
) {
  if (selectedIndex >= 0 && selectedIndex < disabled.length && !disabled[selectedIndex]) {
    return selectedIndex;
  }
  return disabled.findIndex((isDisabled) => !isDisabled);
}

export function resolvePreviewRovingTabTarget({
  currentIndex,
  key,
  disabled,
}: {
  currentIndex: number;
  key: PreviewRovingTabKey;
  disabled: ReadonlyArray<boolean>;
}) {
  const enabledIndices = disabled
    .map((isDisabled, index) => isDisabled ? -1 : index)
    .filter((index) => index >= 0);

  if (!enabledIndices.length) return -1;
  if (key === 'Home') return enabledIndices[0];
  if (key === 'End') return enabledIndices[enabledIndices.length - 1];

  const currentPosition = Math.max(0, enabledIndices.indexOf(currentIndex));
  const direction = key === 'ArrowRight' || key === 'ArrowDown' ? 1 : -1;
  const nextPosition = (currentPosition + direction + enabledIndices.length) % enabledIndices.length;
  return enabledIndices[nextPosition];
}
