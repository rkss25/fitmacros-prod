import { TextInput } from 'react-native';
import type { PreviewFocusMeasureTarget } from './PreviewFocusRevealSurface';

/** Current native host input, resolved at measurement time. */
export function getPreviewFocusedInputTarget(): PreviewFocusMeasureTarget | null {
  const input = TextInput.State.currentlyFocusedInput();
  return input && typeof input.measureInWindow === 'function'
    ? input as PreviewFocusMeasureTarget
    : null;
}
