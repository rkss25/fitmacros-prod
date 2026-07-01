import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import CustomRangeModal from './CustomRangeModal';

const originalRequestAnimationFrame = window.requestAnimationFrame;
const originalCancelAnimationFrame = window.cancelAnimationFrame;

function rect({ top, right, bottom, left, width, height }) {
  return {
    top,
    right,
    bottom,
    left,
    width,
    height,
    x: left,
    y: top,
    toJSON: () => {},
  };
}

beforeEach(() => {
  Object.defineProperty(window, 'innerWidth', { value: 360, configurable: true, writable: true });
  Object.defineProperty(window, 'innerHeight', { value: 760, configurable: true, writable: true });

  window.requestAnimationFrame = vi.fn((callback) => {
    callback();
    return 1;
  });
  window.cancelAnimationFrame = vi.fn();
});

afterEach(() => {
  cleanup();
  document.body.innerHTML = '';
  window.requestAnimationFrame = originalRequestAnimationFrame;
  window.cancelAnimationFrame = originalCancelAnimationFrame;
});

describe('CustomRangeModal', () => {
  it('clamps the anchored panel within the app side margins on small viewports', () => {
    const frame = document.createElement('div');
    frame.className = 'fitmacros-content-frame';
    frame.getBoundingClientRect = vi.fn(() => rect({
      top: 60,
      right: 344,
      bottom: 700,
      left: 16,
      width: 328,
      height: 640,
    }));

    const inner = document.createElement('main');
    inner.getBoundingClientRect = vi.fn(() => rect({
      top: 60,
      right: 344,
      bottom: 700,
      left: 16,
      width: 328,
      height: 640,
    }));
    frame.appendChild(inner);
    document.body.appendChild(frame);

    render(
      <CustomRangeModal
        open
        range={{ startDate: '2026-06-01', endDate: '2026-06-07' }}
        anchorRect={rect({ top: 42, right: 348, bottom: 80, left: 310, width: 38, height: 38 })}
        onApply={vi.fn()}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText('Custom Range')).toBeInTheDocument();

    const panel = document.querySelector('[style*="--custom-range-modal-width"]');
    expect(panel.style.getPropertyValue('--custom-range-modal-left')).toBe('16px');
    expect(panel.style.getPropertyValue('--custom-range-modal-width')).toBe('328px');
    expect(panel.style.getPropertyValue('--custom-range-modal-top')).toBe('92px');
  });
});
