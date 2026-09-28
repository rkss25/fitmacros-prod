import type { ReactNode } from 'react';

export type DateRangeValue = { start: string; end: string };

type ActiveAwareLauncherProps = {
  onActiveChange?: (active: boolean) => void;
};

export type SingleDateLauncherProps = ActiveAwareLauncherProps & {
  value: string;
  minimumDate?: string;
  maximumDate?: string;
  onChange: (value: string) => void;
  children: (open: () => void, active: boolean) => ReactNode;
};

export type DateRangeLauncherProps = ActiveAwareLauncherProps & {
  value: DateRangeValue;
  minimumDate?: string;
  maximumDate?: string;
  onChange: (value: DateRangeValue) => void;
  children: (open: () => void, active: boolean) => ReactNode;
};
