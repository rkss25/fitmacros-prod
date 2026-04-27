import React from 'react';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import EngineSmartInsightsList from './EngineSmartInsightsList';
import styles from './EngineSmartInsightsList.module.css';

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

    expect(screen.getByText('GUIDANCE')).toBeInTheDocument();
    expect(screen.getByText('Current target looks reasonable')).toBeInTheDocument();
    expect(screen.getByText('On track')).toBeInTheDocument();
  });

  it('uses distinct badge classes for consistency and adherence cards', () => {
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

    expect(screen.getByText('Warning')).toHaveClass(styles.badgeConsistency);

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

    expect(screen.getByText('Info')).toHaveClass(styles.badgeAdherence);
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
    expect(screen.getByText(/You still have about 150 kcal left/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /today is still manageable/i }));
    expect(screen.queryByText(/You still have about 150 kcal left/)).not.toBeInTheDocument();
  });
});
