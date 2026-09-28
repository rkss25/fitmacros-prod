import { createElement, useRef, useState } from 'react';

import type { DateRangeLauncherProps, SingleDateLauncherProps } from './NativeDatePickerLauncher.types';

function openNativePicker(input: HTMLInputElement | null) {
  if (!input) return;
  input.focus({ preventScroll: true });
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
  width: '100%',
  height: '100%',
  flex: 1,
  minWidth: 0,
} as const;

const nativeInputOverlayStyle = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  opacity: 0.001,
  cursor: 'pointer',
  zIndex: 20,
  border: 0,
  padding: 0,
  margin: 0,
  fontSize: '16px',
  background: 'transparent',
} as const;

export function NativeSingleDateLauncher({ value, minimumDate, maximumDate, onChange, onActiveChange, children }: SingleDateLauncherProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [active, setActiveState] = useState(false);
  const setActive = (next: boolean) => {
    setActiveState(next);
    onActiveChange?.(next);
  };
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
      'aria-label': 'Choose date',
      style: nativeInputOverlayStyle,
      onPointerDown: () => setActive(true),
      onClick: (event: any) => {
        setActive(true);
        const input = event.currentTarget as HTMLInputElement;
        try { input.showPicker?.(); } catch { /* Native click is already in progress. */ }
      },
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

export function NativeDateRangeLauncher({ value, minimumDate, maximumDate, onChange, onActiveChange, children }: DateRangeLauncherProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [stage, setStage] = useState<'start' | 'end'>('start');
  const stageRef = useRef<'start' | 'end'>('start');
  const pendingStart = useRef(value.start);
  const [active, setActiveState] = useState(false);

  const setActive = (next: boolean) => {
    setActiveState(next);
    onActiveChange?.(next);
  };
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
      'aria-label': stage === 'start' ? 'Choose start date' : 'Choose end date',
      style: nativeInputOverlayStyle,
      onPointerDown: () => setActive(true),
      onClick: (event: any) => {
        setActive(true);
        const input = event.currentTarget as HTMLInputElement;
        try { input.showPicker?.(); } catch { /* Native click is already in progress. */ }
      },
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
          requestAnimationFrame(() => openNativePicker(inputRef.current));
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
