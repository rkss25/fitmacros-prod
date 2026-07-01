import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import ChartMetricFooter from './ChartMetricFooter';

afterEach(() => {
  cleanup();
});

describe('ChartMetricFooter', () => {
  it('opens chart metric details even when the value is not visibly truncated', () => {
    render(
      <ChartMetricFooter
        variant="chart"
        items={[{ key: 'tdee', label: 'TDEE', value: 2461, unit: 'kcal' }]}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'TDEE: 2461 kcal' }));

    expect(screen.getByLabelText('TDEE details')).toBeInTheDocument();
    expect(screen.getByText('2461 kcal')).toBeInTheDocument();
  });

  it('uses shared panel motion for the chart metric value pop-up open and close states', async () => {
    render(
      <ChartMetricFooter
        variant="chart"
        items={[{ key: 'tdee', label: 'TDEE', value: 2461, unit: 'kcal' }]}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'TDEE: 2461 kcal' }));

    await waitFor(() => {
      expect(screen.getByLabelText('TDEE details')).toHaveClass(
        'fm-menu-panel-motion',
        'fm-menu-panel-entering'
      );
    });

    fireEvent.keyDown(document, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.getByLabelText('TDEE details')).toHaveClass(
        'fm-menu-panel-motion',
        'fm-menu-panel-exiting'
      );
    });

    await waitFor(() => {
      expect(screen.queryByLabelText('TDEE details')).not.toBeInTheDocument();
    });
  });

  it('keeps overview metrics non-button content unless overflow is detected', () => {
    render(
      <ChartMetricFooter
        variant="overview"
        items={[{ key: 'target', label: 'Target', value: 2166, unit: 'kcal' }]}
      />
    );

    expect(screen.queryByRole('button', { name: 'Target: 2166 kcal' })).not.toBeInTheDocument();
    expect(screen.getByText('2166')).toBeInTheDocument();
    expect(screen.getByText('kcal')).toBeInTheDocument();
  });
});
