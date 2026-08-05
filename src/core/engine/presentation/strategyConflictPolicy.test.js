import { describe, expect, it } from 'vitest';

import { BRAIN_STRATEGY_OBJECTIVES } from '../strategy/strategyTypes.js';
import { harmonizeStrategyAndAnalysisCards } from './strategyConflictPolicy.js';

describe('strategy conflict policy', () => {
  it('suppresses only overlapping recommendation-owned analysis', () => {
    const result = harmonizeStrategyAndAnalysisCards({
      strategy: { primaryObjective: BRAIN_STRATEGY_OBJECTIVES.improveLoggingConsistency },
      strategyCards: [{ id: 'strategy', isSummary: true, evidenceIds: ['e1'] }],
      analysisCards: [
        { id: 'insights-logging-coverage', title: 'Logging coverage', recommendationOwned: true },
        { id: 'insights-protein', title: 'Protein is low' },
      ],
    });

    expect(result.cards.map((card) => card.id)).toEqual(['strategy', 'insights-protein']);
    expect(result.diagnostics.suppressedIds).toEqual(['insights-logging-coverage']);
  });

  it('keeps same-family evidence when it is not recommendation-owned or trace-overlapping', () => {
    const result = harmonizeStrategyAndAnalysisCards({
      strategy: { primaryObjective: BRAIN_STRATEGY_OBJECTIVES.protectProteinExecution },
      strategyCards: [{ id: 'strategy', isSummary: true, evidenceIds: ['strategy-evidence'] }],
      analysisCards: [{ id: 'protein-chart', title: 'Protein trend evidence', evidenceIds: ['other'] }],
    });

    expect(result.cards).toHaveLength(2);
    expect(result.diagnostics.suppressedCount).toBe(0);
  });

  it('preserves an independent warning even when it shares the strategy family', () => {
    const result = harmonizeStrategyAndAnalysisCards({
      strategy: { primaryObjective: BRAIN_STRATEGY_OBJECTIVES.improveLoggingConsistency },
      strategyCards: [{ id: 'strategy', isSummary: true, evidenceIds: ['strategy.logging'] }],
      analysisCards: [
        {
          id: 'insights-logging-coverage',
          title: 'Logging coverage',
          recommendationOwned: true,
          tone: 'info',
        },
        {
          id: 'insights-logging-safety-warning',
          title: 'Logging pattern may hide a safety issue',
          recommendationOwned: true,
          tone: 'warning',
          evidenceIds: ['independent.warning'],
        },
      ],
    });

    expect(result.cards.map((card) => card.id)).toEqual([
      'strategy',
      'insights-logging-safety-warning',
    ]);
    expect(result.diagnostics.suppressedIds).toEqual(['insights-logging-coverage']);
  });

});
