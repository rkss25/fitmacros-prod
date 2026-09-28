import type { ReactNode } from 'react';

export type DateRangeValue = { start: string; end: string };

export type SingleDateLauncherProps = {
  value: string;
  minimumDate?: string;
  maximumDate?: string;
  onChange: (value: string) => void;
  children: (open: () => void, active: boolean) => ReactNode;
};

export type DateRangeLauncherProps = {
  value: DateRangeValue;
  minimumDate?: string;
  maximumDate?: string;
  onChange: (value: DateRangeValue) => void;
  children: (open: () => void, active: boolean) => ReactNode;
};
