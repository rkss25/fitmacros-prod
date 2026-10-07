export type InteractionHardeningScenario = Readonly<{
  id: string;
  area: 'focus' | 'viewport';
  currentStatus: 'known-failure' | 'pending-evidence' | 'source-hardened';
  setup: readonly string[];
  trigger: string;
  expected: readonly string[];
}>;

export const interactionHardeningScenarios: readonly InteractionHardeningScenario[] = Object.freeze([
  {
    id: 'barcode-focus-before-typing',
    area: 'focus',
    currentStatus: 'source-hardened',
    setup: ['Open Modernization Preview Barcode camera.', 'Leave the manual barcode entry empty.'],
    trigger: 'Tap the manual barcode input and do not type.',
    expected: ['The input receives focus.', 'The keyboard may open.', 'The focused barcode control is visible immediately before the first character is typed.'],
  },
  {
    id: 'portrait-to-landscape-baseline-reset',
    area: 'viewport',
    currentStatus: 'source-hardened',
    setup: ['Start at a portrait layout viewport near 844 px high with no keyboard.'],
    trigger: 'Rotate to a landscape layout viewport near 390 px high with no keyboard.',
    expected: ['The new landscape layout becomes the baseline.', 'No keyboard inset is inferred solely from the orientation change.'],
  },
  {
    id: 'landscape-to-portrait-baseline-reset',
    area: 'viewport',
    currentStatus: 'source-hardened',
    setup: ['Start at a landscape layout viewport near 390 px high with no keyboard.'],
    trigger: 'Rotate to a portrait layout viewport near 844 px high with no keyboard.',
    expected: ['The portrait layout becomes the current baseline.', 'No stale landscape state survives the transition.'],
  },
  {
    id: 'window-or-split-screen-resize-without-keyboard',
    area: 'viewport',
    currentStatus: 'source-hardened',
    setup: ['Use a resizable desktop/tablet viewport with no focused text field and no keyboard.'],
    trigger: 'Reduce the layout height substantially through window resizing or split-screen.',
    expected: ['The resize is treated as a genuine layout change.', 'Keyboard visibility remains false.', 'Keyboard inset remains zero.'],
  },
  {
    id: 'visual-viewport-keyboard-open-close',
    area: 'viewport',
    currentStatus: 'source-hardened',
    setup: ['Use a focused text control in a stable mobile web/PWA layout viewport.'],
    trigger: 'Open and then close the software keyboard so VisualViewport shrinks and restores.',
    expected: ['The safe visible rect follows VisualViewport height and offset.', 'Keyboard occlusion is represented while open.', 'Closing the keyboard restores the safe visible rect without retaining stale inset.'],
  },
  {
    id: 'keyboard-open-during-orientation-change',
    area: 'viewport',
    currentStatus: 'source-hardened',
    setup: ['Focus a text control with the software keyboard open in portrait.'],
    trigger: 'Rotate to landscape while the keyboard remains open or is transitioning.',
    expected: ['The layout baseline resets for the new orientation.', 'Any keyboard occlusion is derived from the new orientation rather than the old portrait height.', 'The model settles cleanly when the keyboard closes.'],
  },
]);

export const interactionHardeningScenarioIds = Object.freeze(
  interactionHardeningScenarios.map((scenario) => scenario.id),
);
