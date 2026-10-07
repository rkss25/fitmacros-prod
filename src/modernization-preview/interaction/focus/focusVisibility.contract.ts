export const PREVIEW_FOCUS_REVEAL_GAP = 12;
export const PREVIEW_ACTIVE_SCROLL_SETTLE_MS = 140;

export type PreviewFocusRect = Readonly<{
  top: number;
  right: number;
  bottom: number;
  left: number;
  width: number;
  height: number;
}>;

export type PreviewFocusScrollOwner = Readonly<{
  id: string;
  element: HTMLElement;
}>;
