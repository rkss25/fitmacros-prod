import { createElement, useRef, useState } from 'react';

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

const launcherStyle = {
  position: 'relative',
  display: 'flex',
  flexShrink: 0,
} as const;

const nativeInputOverlayStyle = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  opacity: 0,
  cursor: 'pointer',
  zIndex: 5,
  border: 0,
  padding: 0,
  margin: 0,
} as const;

export function NativeSingleDateLauncher({ value, minimumDate, maximumDate, onChange, children }: SingleDateLauncherProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [active, setActive] = useState(false);
  const open = () => {
    setActive(true);
    openNativePicker(inputRef.current);
  };

  return createElement(
    'div',
    { style: launcherStyle },
    children(open, active),
    createElement('input', {
      ref: inputRef,
      type: 'date',
      value,
      min: minimumDate,
      max: maximumDate,
      tabIndex: -1,
      'aria-hidden': true,
      style: nativeInputOverlayStyle,
      onPointerDown: () => setActive(true),
      onFocus: () => setActive(true),
      onBlur: () => setActive(false),
      onChange: (event: any) => {
        const next = (event.currentTarget as HTMLInputElement).value;
        if (next) onChange(next);
        setActive(false);
      },
    }),
  );
}

export function NativeDateRangeLauncher({ value, minimumDate, maximumDate, onChange, children }: DateRangeLauncherProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [stage, setStage] = useState<'start' | 'end'>('start');
  const stageRef = useRef<'start' | 'end'>('start');
  const pendingStart = useRef(value.start);
  const [active, setActive] = useState(false);

  const updateStage = (next: 'start' | 'end') => {
    stageRef.current = next;
    setStage(next);
  };

  const open = () => {
    if (stageRef.current === 'start') pendingStart.current = value.start;
    setActive(true);
    openNativePicker(inputRef.current);
  };

  const inputValue = stage === 'start' ? value.start : (value.end < pendingStart.current ? pendingStart.current : value.end);
  const inputMinimum = stage === 'end' ? pendingStart.current : minimumDate;

  return createElement(
    'div',
    { style: launcherStyle },
    children(open, active),
    createElement('input', {
      ref: inputRef,
      type: 'date',
      value: inputValue,
      min: inputMinimum,
      max: maximumDate,
      tabIndex: -1,
      'aria-hidden': true,
      style: nativeInputOverlayStyle,
      onPointerDown: () => setActive(true),
      onFocus: () => setActive(true),
      onBlur: () => {
        if (stageRef.current === 'start') setActive(false);
      },
      onChange: (event: any) => {
        const next = (event.currentTarget as HTMLInputElement).value;
        if (!next) return;

        if (stageRef.current === 'start') {
          pendingStart.current = next;
          updateStage('end');
          setActive(true);
          setTimeout(() => openNativePicker(inputRef.current), 0);
          return;
        }

        const start = pendingStart.current;
        onChange({ start, end: next < start ? start : next });
        updateStage('start');
        setActive(false);
      },
    }),
  );
}
