import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import AnalysisStateChip from './AnalysisStateChip';

describe('AnalysisStateChip', () => {
  it('maps Today and analysis status labels to shared visual states', () => {
    render(
      <div>
        <AnalysisStateChip label="On Track" statusLabel="On track" borderless />
        <AnalysisStateChip label="Over" statusLabel="Over" borderless />
        <AnalysisStateChip label="Open" statusLabel="Open" borderless />
        <AnalysisStateChip label="Closed" statusLabel="Closed" borderless />
      </div>
    );

    expect(screen.getByText('On Track')).toHaveAttribute('data-state', 'onTrack');
    expect(screen.getByText('Over')).toHaveAttribute('data-state', 'over');
    expect(screen.getByText('Open')).toHaveAttribute('data-state', 'open');
    expect(screen.getByText('Closed')).toHaveAttribute('data-state', 'closed');
    expect(screen.getByText('Over')).toHaveAttribute('data-borderless', 'true');
  });

  it('keeps the existing analysis consistency and adherence states shared', () => {
    render(
      <div>
        <AnalysisStateChip label="Warning" tone="warning" insightId="insights-logging-consistency" />
        <AnalysisStateChip label="Info" tone="info" insightId="insights-protein-adherence" />
      </div>
    );

    expect(screen.getByText('Warning')).toHaveAttribute('data-state', 'consistency');
    expect(screen.getByText('Info')).toHaveAttribute('data-state', 'adherence');
  });
});
