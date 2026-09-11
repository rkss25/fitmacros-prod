import type { ComponentType, ReactNode } from 'react';

export type ScreenCrashBoundaryProps = {
  children?: ReactNode;
  boundaryName?: string;
  resetKeys?: readonly unknown[];
  title?: string;
  description?: string;
};

declare const ScreenCrashBoundary: ComponentType<ScreenCrashBoundaryProps>;

export default ScreenCrashBoundary;
