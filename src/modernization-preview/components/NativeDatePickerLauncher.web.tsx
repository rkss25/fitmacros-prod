import { createElement, useRef, useState } from 'react';

import type { DateRangeLauncherProps, SingleDateLauncherProps } from './NativeDatePickerLauncher.types';

function openNativePicker(input: HTMLInputElement | null) {
  if (!input) return;
  input.focus({ preventScroll: true });
  try {
    input.showPicker?.();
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
  zIndex: 30,
  border: 0,
  padding: 0,
  margin: 0,
  fontSize: '16px',
  background: 'transparent',
  WebkitAppearance: 'auto',
  appearance: 'auto',
  pointerEvents: 'auto',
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
      'aria-label': 'Choose date',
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

export function NativeDateRangeLauncher({ value, minimumDate, maximumDate, onChange, onActiveChange, children }: DateRangeLauncherProps) {
  const startRef = useRef<HTMLInputElement | null>(null);
  const endRef = useRef<HTMLInputElement | null>(null);
  const [stage, setStage] = useState<'start' | 'end'>('start');
  const [draftStart, setDraftStart] = useState(value.start);
  const [active, setActiveState] = useState(false);

  const setActive = (next: boolean) => {
    setActiveState(next);
    onActiveChange?.(next);
  };
  const begin = () => {
    setStage('start');
    setDraftStart(value.start);
    setActive(true);
    requestAnimationFrame(() => openNativePicker(startRef.current));
  };

  const common = {
    style: nativeInputOverlayStyle,
    max: maximumDate,
    onPointerDown: () => setActive(true),
    onFocus: () => setActive(true),
  } as const;

  return createElement(
    'div',
    { style: launcherStyle },
    children(begin, active),
    createElement('input', {
      ...common,
      ref: startRef,
      type: 'date',
      value: stage === 'start' ? value.start : draftStart,
      min: minimumDate,
      'aria-label': 'Choose start date',
      style: { ...nativeInputOverlayStyle, pointerEvents: stage === 'start' ? 'auto' : 'none' },
      onChange: (event: any) => {
        const next = (event.currentTarget as HTMLInputElement).value;
        if (!next) return;
        setDraftStart(next);
        setStage('end');
        setActive(true);
        requestAnimationFrame(() => openNativePicker(endRef.current));
      },
    }),
    createElement('input', {
      ...common,
      ref: endRef,
      type: 'date',
      value: value.end < draftStart ? draftStart : value.end,
      min: draftStart,
      'aria-label': 'Choose end date',
      style: { ...nativeInputOverlayStyle, pointerEvents: stage === 'end' ? 'auto' : 'none' },
      onBlur: () => {
        if (stage === 'end') setActive(false);
      },
      onChange: (event: any) => {
        const next = (event.currentTarget as HTMLInputElement).value;
        if (!next) return;
        onChange({ start: draftStart, end: next < draftStart ? draftStart : next });
        setStage('start');
        setActive(false);
      },
    }),
  );
}
