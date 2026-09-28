import { createElement, useRef } from 'react';

import type { DateRangeLauncherProps, SingleDateLauncherProps } from './NativeDatePickerLauncher.types';

function openNativePicker(input: HTMLInputElement | null) {
  if (!input) return;
  try {
    if (typeof input.showPicker === 'function') input.showPicker();
    else input.click();
  } catch {
    input.click();
  }
}

const hiddenInputStyle = {
  position: 'fixed',
  width: 1,
  height: 1,
  opacity: 0,
  pointerEvents: 'none',
  left: -1000,
  top: -1000,
} as const;

export function NativeSingleDateLauncher({ value, minimumDate, maximumDate, onChange, children }: SingleDateLauncherProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  return (
    <>
      {children(() => openNativePicker(inputRef.current))}
      {createElement('input', {
        ref: inputRef,
        type: 'date',
        value,
        min: minimumDate,
        max: maximumDate,
        tabIndex: -1,
        'aria-hidden': true,
        style: hiddenInputStyle,
        onChange: (event: any) => {
          const next = (event.currentTarget as HTMLInputElement).value;
          if (next) onChange(next);
        },
      })}
    </>
  );
}

export function NativeDateRangeLauncher({ value, minimumDate, maximumDate, onChange, children }: DateRangeLauncherProps) {
  const startRef = useRef<HTMLInputElement | null>(null);
  const endRef = useRef<HTMLInputElement | null>(null);
  const pendingStart = useRef(value.start);

  const open = () => {
    pendingStart.current = value.start;
    openNativePicker(startRef.current);
  };

  return (
    <>
      {children(open)}
      {createElement('input', {
        ref: startRef,
        type: 'date',
        value: value.start,
        min: minimumDate,
        max: maximumDate,
        tabIndex: -1,
        'aria-hidden': true,
        style: hiddenInputStyle,
        onChange: (event: any) => {
          const nextStart = (event.currentTarget as HTMLInputElement).value;
          if (!nextStart) return;
          pendingStart.current = nextStart;
          if (endRef.current) {
            endRef.current.min = nextStart;
            if (endRef.current.value < nextStart) endRef.current.value = nextStart;
          }
          setTimeout(() => openNativePicker(endRef.current), 0);
        },
      })}
      {createElement('input', {
        ref: endRef,
        type: 'date',
        value: value.end,
        min: pendingStart.current || minimumDate,
        max: maximumDate,
        tabIndex: -1,
        'aria-hidden': true,
        style: hiddenInputStyle,
        onChange: (event: any) => {
          const nextEnd = (event.currentTarget as HTMLInputElement).value;
          const nextStart = pendingStart.current;
          if (!nextStart || !nextEnd) return;
          onChange({ start: nextStart, end: nextEnd < nextStart ? nextStart : nextEnd });
        },
      })}
    </>
  );
}
