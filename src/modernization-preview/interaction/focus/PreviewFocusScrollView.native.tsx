import { forwardRef, type ComponentProps } from 'react';
import {
  KeyboardAwareScrollView,
  type KeyboardAwareScrollViewRef,
} from 'react-native-keyboard-controller';

import { PREVIEW_FOCUS_REVEAL_GAP } from './focusVisibility.contract';

type PreviewFocusScrollViewProps = ComponentProps<typeof KeyboardAwareScrollView> & {
  focusOwnerId: string;
};

export const PreviewFocusScrollView = forwardRef<KeyboardAwareScrollViewRef, PreviewFocusScrollViewProps>(
  function PreviewFocusScrollView({ focusOwnerId: _focusOwnerId, bottomOffset, ...props }, ref) {
    return (
      <KeyboardAwareScrollView
        {...props}
        ref={ref}
        bottomOffset={bottomOffset ?? PREVIEW_FOCUS_REVEAL_GAP}
      />
    );
  },
);
