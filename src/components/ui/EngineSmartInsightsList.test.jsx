import React from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import EngineSmartInsightsList from './EngineSmartInsightsList';

describe('EngineSmartInsightsList', () => {
  it('renders nothing when empty and hideWhenEmpty is true', () => {
    const { container } = render(React.createElement(EngineSmartInsightsList, { insights: [] }));
    expect(container.firstChild).toBeNull();
  });

  it('renders guidance cards when insights are provided', () => {
    render(
      React.createElement(EngineSmartInsightsList, {
        label: 'GUIDANCE',
        insights: [
          {
            id: 'adaptive-recommendation',
            title: 'Current target looks reasonable',
            description: 'Confidence: high.',
            tone: 'positive',
          },
        ],
      })
    );

    expect(screen.getByText('Guidance')).toBeInTheDocument();
    expect(screen.getByText('Current target looks reasonable')).toBeInTheDocument();
    expect(screen.getByText('On track')).toBeInTheDocument();
  });

  it('uses the shared analysis chip states for consistency and adherence cards', () => {
    const { rerender } = render(
      <EngineSmartInsightsList
        insights={[
          {
            id: 'insights-logging-consistency',
            title: 'Logging consistency is soft',
            description: 'Coverage is patchy.',
            tone: 'warning',
          },
        ]}
        hideWhenEmpty={false}
      />
    );

    expect(screen.getByText('Warning')).toHaveAttribute('data-state', 'consistency');

    rerender(
      <EngineSmartInsightsList
        insights={[
          {
            id: 'insights-protein-adherence',
            title: 'Protein adherence is drifting',
            description: 'Average protein is off target.',
            tone: 'info',
          },
        ]}
        hideWhenEmpty={false}
      />
    );

    expect(screen.getByText('Info')).toHaveAttribute('data-state', 'adherence');
  });

  it('supports grouped today guidance that opens by default and can be tucked', () => {
    render(
      <EngineSmartInsightsList
        label="GUIDANCE"
        grouped
        defaultExpanded
        insights={[
          {
            id: 'summary',
            title: 'Today is still manageable, but the finish needs to stay controlled',
            description: 'You still have about 150 kcal left. Protein is 10 g over.',
            tone: 'warning',
            isSummary: true,
          },
          {
            id: 'line-1',
            description: 'Protein is already over target, so there is no need to force another protein-heavy meal.',
            tone: 'info',
          },
        ]}
      />
    );

    expect(screen.getByText('Today is still manageable, but the finish needs to stay controlled')).toBeInTheDocument();
    expect(screen.getByText('Caution')).toHaveAttribute('data-state', 'watch');
    expect(screen.getByText('2 items')).toBeInTheDocument();
    expect(screen.getByText(/You still have about 150 kcal left/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /collapse analysis/i }));
    expect(screen.queryByText(/You still have about 150 kcal left/)).not.toBeInTheDocument();
  });

  it('adds a positive summary status chip before the grouped analysis count', () => {
    render(
      <EngineSmartInsightsList
        label="ANALYSIS"
        grouped
        insights={[
          {
            id: 'insights-pattern-clean',
            title: 'The pattern is landing cleanly',
            description: 'Average intake is close to target.',
            tone: 'positive',
          },
          {
            id: 'insights-trust',
            description: 'The range has enough logging coverage.',
            tone: 'positive',
          },
        ]}
      />
    );

    expect(screen.getByText('Good')).toHaveAttribute('data-state', 'onTrack');
    expect(screen.getByText('2 items')).toBeInTheDocument();
  });
});
