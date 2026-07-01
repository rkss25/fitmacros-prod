import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import ChartFrame from './ChartFrame';
import {
  ChartTooltip,
  ChartTooltipLabel,
  ChartTooltipValue,
} from './ChartCardFrame';

const rechartsMockState = vi.hoisted(() => ({
  active: true,
  lastTooltipProps: null,
}));

vi.mock('recharts', async () => {
  const React = await import('react');
  const Passthrough = ({ children }) => React.createElement('div', null, children);
  const Tooltip = (props) => {
    rechartsMockState.lastTooltipProps = props;
    const tooltipProps = {
      active: rechartsMockState.active,
      payload: rechartsMockState.active ? [{ value: 42, payload: { label: 'Today' } }] : [],
      label: 'Today',
    };
    const content = React.isValidElement(props.content)
      ? React.cloneElement(props.content, tooltipProps)
      : props.content(tooltipProps);

    return React.createElement(
      'div',
      { 'data-testid': 'mock-recharts-tooltip' },
      content
    );
  };

  return {
    Area: () => null,
    AreaChart: Passthrough,
    CartesianGrid: () => null,
    Line: () => null,
    LineChart: Passthrough,
    ReferenceLine: () => null,
    ResponsiveContainer: Passthrough,
    Tooltip,
    XAxis: () => null,
    YAxis: () => null,
  };
});

function renderMotionChart() {
  return render(
    <ChartFrame
      data={[{ label: 'Today', value: 42 }]}
      tooltip={(
        <ChartTooltip>
          <ChartTooltipLabel>Today</ChartTooltipLabel>
          <ChartTooltipValue>42 kcal</ChartTooltipValue>
        </ChartTooltip>
      )}
    >
      <span data-testid="chart-child" />
    </ChartFrame>
  );
}

describe('ChartFrame tooltip motion', () => {
  it('keeps the Recharts wrapper visible so shared tooltip motion owns enter and exit visibility', async () => {
    rechartsMockState.active = true;

    const { rerender } = renderMotionChart();

    expect(rechartsMockState.lastTooltipProps?.wrapperStyle).toMatchObject({
      visibility: 'visible',
    });
    expect(screen.getByText('42 kcal')).toBeInTheDocument();
    expect(document.querySelector('.fm-menu-panel-motion.fm-menu-panel-entering')).toBeInTheDocument();

    rechartsMockState.active = false;
    rerender(
      <ChartFrame
        data={[{ label: 'Today', value: 42 }]}
        tooltip={(
          <ChartTooltip>
            <ChartTooltipLabel>Today</ChartTooltipLabel>
            <ChartTooltipValue>42 kcal</ChartTooltipValue>
          </ChartTooltip>
        )}
      >
        <span data-testid="chart-child" />
      </ChartFrame>
    );

    expect(screen.getByText('42 kcal')).toBeInTheDocument();
    await waitFor(() => {
      expect(document.querySelector('.fm-menu-panel-motion.fm-menu-panel-exiting')).toBeInTheDocument();
    });
  });
});
