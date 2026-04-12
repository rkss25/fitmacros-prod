import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import InsightsSmartSection from './InsightsSmartSection';

describe('InsightsSmartSection', () => {
  it('renders structured analysis cards instead of a single guidance block', () => {
    render(
      <InsightsSmartSection
        historyDays={[
          { dayId: '2026-04-01', totals: { kcal: 2000, proteinG: 150, carbsG: 200, fatG: 60 }, entryCount: 3 },
          { dayId: '2026-04-02', totals: { kcal: 2400, proteinG: 90, carbsG: 260, fatG: 80 }, entryCount: 2 },
        ]}
        activeTarget={{ kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 }}
        range={{ startDate: '2026-04-01', endDate: '2026-04-02' }}
        engineOutput={{ behavior: { loggingCoverage: { score: 100 } }, progress: { weightTrend: { ready: false } }, recommendations: {}, adaptive: {} }}
      />
    );

    expect(screen.getByText('ANALYSIS')).toBeInTheDocument();
    // When calories are on target and variance is clean, the engine emits a merged clean-pattern card
    expect(screen.getByText('The pattern is landing cleanly')).toBeInTheDocument();
    expect(screen.getByText(/Macro balance/)).toBeInTheDocument();
  });
});
