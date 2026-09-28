import { createElement, useRef, useState } from 'react';

import type { DateRangeLauncherProps, SingleDateLauncherProps } from './NativeDatePickerLauncher.types';

function openNativePicker(input: HTMLInputElement | null) {
  if (!input) return;
  input.focus({ preventScroll: true });
  try {
    if (typeof input.showPicker === 'function') {
      input.showPicker();
      return;
    }
  } catch {
    // Browser security/support differences fall back to a normal input click below.
  }
  input.click();
}

const launcherStyle = {
  position: 'relative',
  display: 'flex',
  width: '100%',
  height: '100%',
  flex: 1,
  minWidth: 0,
} as const;

const hiddenNativeInputStyle = {
  position: 'absolute',
  right: 0,
  bottom: 0,
  width: '1px',
  height: '1px',
  opacity: 0,
  pointerEvents: 'none',
  border: 0,
  padding: 0,
  margin: 0,
  fontSize: '16px',
  background: 'transparent',
  WebkitAppearance: 'auto',
  appearance: 'auto',
} as const;

export function NativeSingleDateLauncher({ value, minimumDate, maximumDate, onChange, onActiveChange, children }: SingleDateLauncherProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [active, setActiveState] = useState(false);
  const setActive = (next: boolean) => {
    setActiveState(next);
    onActiveChange?.(next);
  };
  const open = () => {
    // Keep the native picker launch in the user's click/tap gesture. Updating React
    // state first can cause Safari/Chromium to reject showPicker() as non-user initiated.
    if (inputRef.current) inputRef.current.value = value;
    openNativePicker(inputRef.current);
    setActive(true);
  };

  return createElement(
    'div',
    { style: launcherStyle },
    children(open, active),
    createElement('input', {
      ref: inputRef,
      type: 'date',
      defaultValue: value,
      min: minimumDate,
      max: maximumDate,
      'aria-label': 'Choose date',
      style: hiddenNativeInputStyle,
      onFocus: () => setActive(true),
      onBlur: () => setActive(false),
      onChange: (event: any) => {
        const input = event.currentTarget as HTMLInputElement;
        const next = input.value;
        if (next) onChange(next);
        setActive(false);
      },
    }),
  );
}

export function NativeDateRangeLauncher({ value, minimumDate, maximumDate, onChange, onActiveChange, children }: DateRangeLauncherProps) {
  const startRef = useRef<HTMLInputElement | null>(null);
  const endRef = useRef<HTMLInputElement | null>(null);
  const draftStartRef = useRef(value.start);
  const stageRef = useRef<'start' | 'end'>('start');
  const [active, setActiveState] = useState(false);

  const setActive = (next: boolean) => {
    setActiveState(next);
    onActiveChange?.(next);
  };

  const begin = () => {
    const startInput = startRef.current;
    const endInput = endRef.current;
    if (stageRef.current === 'end') {
      openNativePicker(endInput);
      setActive(true);
      return;
    }
    draftStartRef.current = value.start;
    if (startInput) startInput.value = value.start;
    if (endInput) {
      endInput.min = value.start;
      endInput.value = value.end < value.start ? value.start : value.end;
    }
    openNativePicker(startInput);
    setActive(true);
  };

  return createElement(
    'div',
    { style: launcherStyle },
    children(begin, active),
    createElement('input', {
      ref: startRef,
      type: 'date',
      defaultValue: value.start,
      min: minimumDate,
      max: maximumDate,
      'aria-label': 'Choose start date',
      style: hiddenNativeInputStyle,
      onFocus: () => setActive(true),
      onBlur: () => {
        if (stageRef.current === 'start') setActive(false);
      },
      onChange: (event: any) => {
        const next = (event.currentTarget as HTMLInputElement).value;
        if (!next) return;
        draftStartRef.current = next;
        stageRef.current = 'end';
        const endInput = endRef.current;
        if (endInput) {
          endInput.min = next;
          if (!endInput.value || endInput.value < next) endInput.value = next;
        }
        // The second picker is opened directly from the first input's native change
        // event, avoiding a render/RAF gap that can invalidate browser picker launch.
        openNativePicker(endInput);
        setActive(true);
      },
    }),
    createElement('input', {
      ref: endRef,
      type: 'date',
      defaultValue: value.end < value.start ? value.start : value.end,
      min: value.start,
      max: maximumDate,
      'aria-label': 'Choose end date',
      style: hiddenNativeInputStyle,
      onBlur: () => setActive(false),
      onChange: (event: any) => {
        const next = (event.currentTarget as HTMLInputElement).value;
        if (!next) return;
        const start = draftStartRef.current;
        onChange({ start, end: next < start ? start : next });
        stageRef.current = 'start';
        setActive(false);
      },
    }),
  );
}
