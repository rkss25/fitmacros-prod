import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';

import { ChartTooltip, ChartTooltipLabel } from './ChartCardFrame';

describe('ChartTooltip', () => {
  it('stays mounted briefly on close so shared panel motion can play', () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <ChartTooltip active>
        <ChartTooltipLabel>Jun 30</ChartTooltipLabel>
      </ChartTooltip>
    );

    expect(screen.getByText('Jun 30')).toBeInTheDocument();

    rerender(
      <ChartTooltip active={false}>
        <ChartTooltipLabel>Jun 30</ChartTooltipLabel>
      </ChartTooltip>
    );

    expect(screen.getByText('Jun 30')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(180);
    });

    expect(screen.queryByText('Jun 30')).not.toBeInTheDocument();
    vi.useRealTimers();
  });
});
