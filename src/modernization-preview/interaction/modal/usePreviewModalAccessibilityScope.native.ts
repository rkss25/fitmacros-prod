import type { PreviewModalAccessibilityOptions } from './modalAccessibility.contract';

export function usePreviewModalAccessibilityScope(_options: PreviewModalAccessibilityOptions) {
  // Native React Native Modal owns platform focus containment.
  // accessibilityViewIsModal remains on the shared modal surface.
}
