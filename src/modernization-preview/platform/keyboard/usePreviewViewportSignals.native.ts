import { useEffect, useState } from 'react';
import { Keyboard, type KeyboardEvent } from 'react-native';

import type { PreviewViewportSignals } from './viewportSignals.contract';

type NativeKeyboardSnapshot = Readonly<{
  visible: boolean;
  height: number;
}>;

export function usePreviewViewportSignals(layoutWidth: number, layoutHeight: number): PreviewViewportSignals {
  const [keyboard, setKeyboard] = useState<NativeKeyboardSnapshot>({ visible: false, height: 0 });

  useEffect(() => {
    const show = (event: KeyboardEvent) => {
      const height = Math.max(0, Math.min(layoutHeight, Number(event.endCoordinates?.height || 0)));
      setKeyboard({ visible: height > 0, height });
    };
    const hide = () => setKeyboard({ visible: false, height: 0 });

    const subscriptions = [
      Keyboard.addListener('keyboardWillShow', show),
      Keyboard.addListener('keyboardDidShow', show),
      Keyboard.addListener('keyboardWillHide', hide),
      Keyboard.addListener('keyboardDidHide', hide),
    ];

    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, [layoutHeight]);

  const keyboardHeight = keyboard.visible ? Math.min(layoutHeight, keyboard.height) : 0;

  return {
    source: 'native',
    layoutWidth,
    layoutHeight,
    visualWidth: layoutWidth,
    visualHeight: Math.max(0, layoutHeight - keyboardHeight),
    viewportOffsetTop: 0,
    viewportOffsetLeft: 0,
    focusedTextInput: keyboard.visible,
    nativeKeyboardVisible: keyboard.visible,
    nativeKeyboardHeight: keyboardHeight,
  };
}
