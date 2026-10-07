export type PreviewModalInitialFocusPolicy = 'first' | 'none';

export type PreviewModalAccessibilityOptions = Readonly<{
  scopeId: string;
  initialFocus?: PreviewModalInitialFocusPolicy;
  initialFocusTargetId?: string;
  accessibilityLabel: string;
}>;
