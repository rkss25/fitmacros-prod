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

/** Original scroll owner identity contract, retained for existing consumers. */
export type PreviewFocusScrollOwner = Readonly<{
  id: string;
  element: HTMLElement;
}>;

/** The web ScrollView's focus behavior is registered through one canonical
 * provider. Padding is owned by React state, not direct DOM manipulation. */
export type PreviewWebFocusScrollRegistration = Readonly<{
  element: HTMLElement;
  scrollToOffset: (offset: number) => void;
  ensureScrollCapacity: (requiredOffset: number) => void;
  resetScrollCapacity: () => void;
}>;
