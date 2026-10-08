export type PreviewViewportSignalSource = 'web' | 'native';

export type PreviewViewportSignals = Readonly<{
  source: PreviewViewportSignalSource;
  layoutWidth: number;
  layoutHeight: number;
  visualWidth: number;
  visualHeight: number;
  viewportOffsetTop: number;
  /** Absolute visual viewport origin in document coordinates (web only). */
  viewportPageTop?: number;
  viewportOffsetLeft: number;
  focusedTextInput: boolean;
  nativeKeyboardVisible: boolean;
  nativeKeyboardHeight: number;
}>;
