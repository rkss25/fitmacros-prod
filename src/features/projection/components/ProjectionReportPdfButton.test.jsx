import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const mockExportProjectionReportToPdf = vi.fn();
const mockOpenPremiumPrompt = vi.fn();
let mockExportGateState = {
  allowed: true,
  ready: true,
  loading: false,
  pending: false,
  locked: false,
};

vi.mock('../../../stores/billingStore.selectors', () => ({
  usePremiumGateState: () => mockExportGateState,
}));

vi.mock('../../../components/premium/usePremiumPrompt', () => ({
  default: () => ({
    openPremiumPrompt: mockOpenPremiumPrompt,
  }),
}));

vi.mock('../lib/projectionReportPdf', () => ({
  exportProjectionReportToPdf: (...args) => mockExportProjectionReportToPdf(...args),
}));

import ProjectionReportPdfButton from './ProjectionReportPdfButton';

describe('ProjectionReportPdfButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockExportGateState = {
      allowed: true,
      ready: true,
      loading: false,
      pending: false,
      locked: false,
    };
  });

  it('exports the projection report when exports are allowed', () => {
    render(<ProjectionReportPdfButton scenario={{ id: 'premium-scenario' }} />);

    fireEvent.click(screen.getByRole('button', { name: /export pdf/i }));

    expect(mockExportProjectionReportToPdf).toHaveBeenCalledWith({
      scenario: { id: 'premium-scenario' },
    });
    expect(mockOpenPremiumPrompt).not.toHaveBeenCalled();
  });

  it('opens the shared premium prompt instead of exporting when exports are locked', () => {
    mockExportGateState = {
      allowed: false,
      ready: true,
      loading: false,
      pending: false,
      locked: true,
    };

    render(<ProjectionReportPdfButton scenario={{ id: 'free-scenario' }} />);

    fireEvent.click(screen.getByRole('button', { name: /export pdf/i }));

    expect(mockExportProjectionReportToPdf).not.toHaveBeenCalled();
    expect(mockOpenPremiumPrompt).toHaveBeenCalledWith('exports', {
      title: 'Export PDF',
      description: 'Export projection reports with Premium.',
    });
  });

  it('does not export or prompt while export access is still loading', () => {
    mockExportGateState = {
      allowed: false,
      ready: false,
      loading: true,
      pending: true,
      locked: false,
    };

    render(<ProjectionReportPdfButton scenario={{ id: 'pending-scenario' }} />);

    const button = screen.getByRole('button', { name: /export pdf/i });
    expect(button).toBeDisabled();

    fireEvent.click(button);

    expect(mockExportProjectionReportToPdf).not.toHaveBeenCalled();
    expect(mockOpenPremiumPrompt).not.toHaveBeenCalled();
  });
});
