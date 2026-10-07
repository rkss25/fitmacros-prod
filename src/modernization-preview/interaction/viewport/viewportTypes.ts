export type PreviewViewportOrientation = 'portrait' | 'landscape';

export type PreviewViewportInsets = Readonly<{
  top: number;
  right: number;
  bottom: number;
  left: number;
}>;

export type PreviewViewportRect = Readonly<{
  top: number;
  right: number;
  bottom: number;
  left: number;
  width: number;
  height: number;
}>;

export type PreviewViewportSnapshot = Readonly<{
  layout: Readonly<{
    width: number;
    height: number;
    orientation: PreviewViewportOrientation;
    epoch: number;
  }>;
  baseline: Readonly<{
    width: number;
    height: number;
  }>;
  visual: PreviewViewportRect;
  safeVisibleRect: PreviewViewportRect;
  keyboard: Readonly<{
    visible: boolean;
    inset: number;
  }>;
}>;

export type PreviewViewportModelState = Readonly<{
  snapshot: PreviewViewportSnapshot;
}>;
