import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePreviewViewportSignals } from '../../platform/keyboard/usePreviewViewportSignals';
import {
  createPreviewViewportModel,
  updatePreviewViewportModel,
} from './viewportModel';
import type { PreviewViewportModelState, PreviewViewportSnapshot } from './viewportTypes';

const PreviewViewportContext = createContext<PreviewViewportSnapshot | null>(null);

export function PreviewViewportProvider({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const signals = usePreviewViewportSignals(width, height);
  const committedModelRef = useRef<PreviewViewportModelState | null>(null);

  const model = useMemo(() => {
    const inputInsets = {
      top: insets.top,
      right: insets.right,
      bottom: insets.bottom,
      left: insets.left,
    };

    return committedModelRef.current
      ? updatePreviewViewportModel(committedModelRef.current, signals, inputInsets)
      : createPreviewViewportModel(signals, inputInsets);
  }, [
    insets.bottom,
    insets.left,
    insets.right,
    insets.top,
    signals.focusedTextInput,
    signals.layoutHeight,
    signals.layoutWidth,
    signals.nativeKeyboardHeight,
    signals.nativeKeyboardVisible,
    signals.source,
    signals.viewportOffsetLeft,
    signals.viewportOffsetTop,
    signals.viewportPageTop,
    signals.visualHeight,
    signals.visualWidth,
  ]);

  useEffect(() => {
    committedModelRef.current = model;
  }, [model]);

  return (
    <PreviewViewportContext.Provider value={model.snapshot}>
      {children}
    </PreviewViewportContext.Provider>
  );
}

export function usePreviewViewport() {
  const viewport = useContext(PreviewViewportContext);
  if (!viewport) {
    throw new Error('usePreviewViewport must be used inside PreviewViewportProvider.');
  }
  return viewport;
}
