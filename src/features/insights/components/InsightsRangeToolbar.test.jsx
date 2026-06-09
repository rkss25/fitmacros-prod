import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const mockOpenPremiumPrompt = vi.fn();
const mockValues = {
  historyDays: [],
  gateState: {
    allowed: false,
    ready: true,
    loading: false,
    pending: false,
    locked: true,
  },
};

vi.mock('../../../stores/dailyLogStore.selectors', () => ({
  useHistoryDays: () => mockValues.historyDays,
}));

vi.mock('../../../stores/billingStore.selectors', () => ({
  usePremiumGateState: () => mockValues.gateState,
}));

vi.mock('../../../components/premium/usePremiumPrompt', () => ({
  default: () => ({ openPremiumPrompt: mockOpenPremiumPrompt }),
}));

vi.mock('../../../components/ui/CustomRangeModal', () => ({
  default: ({ open }) => (open ? <div>custom-range-modal</div> : null),
}));

const { default: InsightsRangeToolbar } = await import('./InsightsRangeToolbar');

describe('InsightsRangeToolbar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockValues.historyDays = [
      { dayId: '2026-06-03' },
      { dayId: '2026-06-09' },
    ];
    mockValues.gateState = {
      allowed: false,
      ready: true,
      loading: false,
      pending: false,
      locked: true,
    };
  });

  it('keeps 1W available and routes longer free-user ranges to the premium prompt', () => {
    render(<InsightsRangeToolbar />);

    fireEvent.click(screen.getByRole('button', { name: 'Show 1W' }));
    expect(mockOpenPremiumPrompt).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Show 1M' }));
    expect(mockOpenPremiumPrompt).toHaveBeenCalledWith('charts', {
      title: 'Longer insight ranges',
      description: '1M is available with Premium. Free users can review 1W insights.',
    });
  });

  it('allows longer ranges when premium range access is available', () => {
    mockValues.gateState = {
      allowed: true,
      ready: true,
      loading: false,
      pending: false,
      locked: false,
    };

    render(<InsightsRangeToolbar />);

    fireEvent.click(screen.getByRole('button', { name: 'Show 1M' }));
    expect(mockOpenPremiumPrompt).not.toHaveBeenCalled();
  });
});
