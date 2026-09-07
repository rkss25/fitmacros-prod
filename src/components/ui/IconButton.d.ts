import type { ComponentType } from 'react';

export type IconButtonProps = {
  icon: ComponentType<any>;
  activeIcon?: ComponentType<any> | null;
  onClick?: (event: any) => void;
  onPointerDown?: (event: any) => void;
  onKeyDown?: (event: any) => void;
  disabled?: boolean;
  title?: string;
  active?: boolean;
  size?: number;
  strokeWidth?: number;
  surface?: string;
  className?: string;
  [key: string]: any;
};

declare const IconButton: ComponentType<IconButtonProps>;

export default IconButton;
