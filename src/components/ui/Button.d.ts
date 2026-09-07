import type { ComponentType, ReactNode } from 'react';

export type ButtonProps = {
  children?: ReactNode;
  onClick?: (event: any) => void;
  onPointerDown?: (event: any) => void;
  onKeyDown?: (event: any) => void;
  type?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  variant?: string;
  size?: string;
  shape?: string;
  noPressEffect?: boolean;
  compact?: boolean;
  accentBorderOnInteraction?: boolean;
  style?: any;
  title?: string;
  className?: string;
  href?: string;
  target?: string;
  rel?: string;
  tabIndex?: number;
  [key: string]: any;
};

declare const Button: ComponentType<ButtonProps>;

export default Button;
