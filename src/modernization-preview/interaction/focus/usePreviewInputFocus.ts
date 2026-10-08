import { useCallback, useState } from 'react';
import type { TextInputProps } from 'react-native';

import { usePreviewFocusVisibilityRegistration } from './PreviewFocusVisibilityContext';

type FocusEvent = Parameters<NonNullable<TextInputProps['onFocus']>>[0];
type BlurEvent = Parameters<NonNullable<TextInputProps['onBlur']>>[0];

/**
 * Single Preview focus-entry contract for ordinary fields and custom editors.
 * Shared focus-aware scroll owners / the root focus provider own reveal geometry.
 * setFocused permits lifecycle owners to clear presentation state on interruption.
 */
export function usePreviewInputFocus({
  onFocus,
  onBlur,
}: Pick<TextInputProps, 'onFocus' | 'onBlur'> = {}) {
  const { requestFocusedControlReveal } = usePreviewFocusVisibilityRegistration();
  const [focused, setFocused] = useState(false);

  const handleFocus = useCallback((event: FocusEvent) => {
    setFocused(true);
    onFocus?.(event);
    requestFocusedControlReveal();
  }, [onFocus, requestFocusedControlReveal]);

  const handleBlur = useCallback((event: BlurEvent) => {
    setFocused(false);
    onBlur?.(event);
  }, [onBlur]);

  return {
    focused,
    setFocused,
    onFocus: handleFocus,
    onBlur: handleBlur,
  };
}
