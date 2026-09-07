import { controlTokens } from '../../design/tokens';

export const buttonVariants = ['primary', 'secondary', 'bordered', 'plain', 'premium'] as const;
export type ButtonVariant = (typeof buttonVariants)[number];

export const buttonSizes = ['small', 'normal', 'medium', 'large', 'toast'] as const;
export type ButtonSize = (typeof buttonSizes)[number];

export const textVariants = [
  'body',
  'bodySmall',
  'caption',
  'micro',
  'label',
  'screenTitle',
  'sectionTitle',
  'cardTitle',
  'metric',
  'button',
] as const;
export type TextVariant = (typeof textVariants)[number];

export type TextTone =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'soft'
  | 'accent'
  | 'danger'
  | 'success'
  | 'premium';

export function normalizeButtonVariant(value?: string): ButtonVariant {
  if (value === 'ghost') return 'plain';
  if (value === 'compactUtility') return 'bordered';
  if (value === 'publicPrimary') return 'primary';
  if (value === 'publicSecondary') return 'secondary';
  return buttonVariants.includes(value as ButtonVariant) ? (value as ButtonVariant) : 'primary';
}

export function normalizeButtonSize(value?: string): ButtonSize {
  if (value === 'compact') return 'small';
  if (value === 'md') return 'normal';
  return buttonSizes.includes(value as ButtonSize) ? (value as ButtonSize) : 'normal';
}

export function getButtonVisualHeight(size: ButtonSize): number {
  return controlTokens.buttonHeights[size];
}
