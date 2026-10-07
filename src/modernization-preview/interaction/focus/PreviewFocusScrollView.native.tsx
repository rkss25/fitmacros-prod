import { forwardRef, type ComponentProps, type ForwardedRef } from 'react';
import {
  KeyboardAwareScrollView,
  type KeyboardAwareScrollViewRef,
} from 'react-native-keyboard-controller';

import { PREVIEW_FOCUS_REVEAL_GAP } from './focusVisibility.contract';
import type { PreviewFocusScrollViewRef } from './PreviewFocusScrollView.types';

type PreviewFocusScrollViewProps = ComponentProps<typeof KeyboardAwareScrollView> & {
  focusOwnerId: string;
};

export const PreviewFocusScrollView = forwardRef<PreviewFocusScrollViewRef, PreviewFocusScrollViewProps>(
  function PreviewFocusScrollView({ focusOwnerId: _focusOwnerId, bottomOffset, ...props }, ref) {
    return (
      <KeyboardAwareScrollView
        {...props}
        ref={ref as ForwardedRef<KeyboardAwareScrollViewRef>}
        bottomOffset={bottomOffset ?? PREVIEW_FOCUS_REVEAL_GAP}
      />
    );
  },
);
