import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import ProjectionAnalysisSection from './ProjectionAnalysisSection';

describe('ProjectionAnalysisSection', () => {
  it('renders simulator analysis with the same expandable analysis presentation used by Insights', () => {
    render(
      <ProjectionAnalysisSection
        scenario={{ goal: 'cut' }}
        metrics={{ targetLikelyReached: true }}
        insights={[
          {
            id: 'primary',
            title: 'Scenario read',
            description: 'Your current setup supports the projected cut path.',
            tone: 'success',
          },
          {
            id: 'macro-support',
            title: 'Macro support',
            description: 'Protein support looks aligned with the projection.',
            tone: 'info',
          },
        ]}
      />
    );

    const toggle = screen.getByRole('button', { name: /collapse analysis/i });

    expect(toggle).toBeInTheDocument();
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Cut path looks reachable')).toBeInTheDocument();
    expect(screen.getByText('Your current setup supports the projected cut path.')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: /analysis details/i })).toBeInTheDocument();
  });

  it('keeps the shared analysis empty state visible when no simulator read is available', () => {
    render(<ProjectionAnalysisSection insights={[]} />);

    expect(screen.getByText('No projection read yet')).toBeInTheDocument();
    expect(screen.getByText('No data')).toBeInTheDocument();
  });
});
