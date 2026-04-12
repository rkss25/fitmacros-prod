import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import CenteredLoader from './CenteredLoader';

describe('CenteredLoader', () => {
  it('holds the final fullscreen status message instead of looping back', () => {
    vi.useFakeTimers();

    render(React.createElement(CenteredLoader, { fullScreen: true }));

    expect(screen.getByText('Logging in...')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2400);
    });

    expect(screen.getByText('Loading...')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(4800);
    });

    expect(screen.queryByText('Logging in...')).not.toBeInTheDocument();
    expect(screen.getByText('Loading...')).toBeInTheDocument();

    vi.useRealTimers();
  });
});
