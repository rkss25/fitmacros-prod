import { describe, expect, it } from 'vitest';

import {
  buildProgramPhaseEnergySentence,
  buildProgramPhaseInterpretation,
  classifyEnergyBalance,
  evaluateProgramPhaseEnergyAlignment,
  evaluateProgramPhaseWeightTrend,
  getEffectiveAnalysisGoal,
  getExpectedEnergyStateForProgramPhase,
  getExpectedWeightTrendForProgramPhase,
} from './phaseInterpretation';

function phaseContext(phaseType) {
  return {
    hasActivePhase: true,
    phaseType,
    phaseLabel: phaseType,
  };
}

describe('program phase interpretation', () => {
  it('classifies energy balance deterministically', () => {
    expect(classifyEnergyBalance(-250)).toBe('deficit');
    expect(classifyEnergyBalance(250)).toBe('surplus');
    expect(classifyEnergyBalance(25)).toBe('near_maintenance');
  });

  it('maps phase types to expected energy and weight directions', () => {
    expect(getExpectedEnergyStateForProgramPhase('cut')).toBe('deficit');
    expect(getExpectedEnergyStateForProgramPhase('gain')).toBe('surplus');
    expect(getExpectedEnergyStateForProgramPhase('maintenance')).toBe('near_maintenance');
    expect(getExpectedEnergyStateForProgramPhase('recomp')).toBe('controlled_balance');

    expect(getExpectedWeightTrendForProgramPhase('cut')).toBe('down');
    expect(getExpectedWeightTrendForProgramPhase('gain')).toBe('up');
    expect(getExpectedWeightTrendForProgramPhase('maintenance')).toBe('flat');
    expect(getExpectedWeightTrendForProgramPhase('recomp')).toBe('flat');
  });

  it('uses active program phase instead of target goal when resolving analysis goal', () => {
    expect(
      getEffectiveAnalysisGoal({
        programPhaseContext: phaseContext('gain'),
        activeTarget: { goal: 'cut' },
      })
    ).toBe('gain');

    expect(
      getEffectiveAnalysisGoal({
        programPhaseContext: null,
        activeTarget: { goal: 'cut' },
      })
    ).toBe('cut');
  });

  it('treats a deficit as aligned for cut and misaligned for gain', () => {
    expect(evaluateProgramPhaseEnergyAlignment({ phaseType: 'cut', energyBalanceKcal: -350 })).toMatchObject({
      energyState: 'deficit',
      alignment: 'aligned',
      tone: 'positive',
    });

    expect(evaluateProgramPhaseEnergyAlignment({ phaseType: 'gain', energyBalanceKcal: -350 })).toMatchObject({
      energyState: 'deficit',
      alignment: 'misaligned',
      tone: 'warning',
    });
  });

  it('treats neutral balance as aligned for maintenance and controlled recomp', () => {
    expect(evaluateProgramPhaseEnergyAlignment({ phaseType: 'maintenance', energyBalanceKcal: 25 })).toMatchObject({
      energyState: 'near_maintenance',
      alignment: 'aligned',
    });

    expect(evaluateProgramPhaseEnergyAlignment({ phaseType: 'recomp', energyBalanceKcal: 180 })).toMatchObject({
      alignment: 'aligned',
      tone: 'positive',
    });
  });

  it('evaluates weight trends through phase intent', () => {
    expect(evaluateProgramPhaseWeightTrend({ phaseType: 'cut', weightTrend: { ready: true, direction: 'down' } })).toMatchObject({
      expectedDirection: 'down',
      alignment: 'aligned',
    });

    expect(evaluateProgramPhaseWeightTrend({ phaseType: 'gain', weightTrend: { ready: true, direction: 'down' } })).toMatchObject({
      expectedDirection: 'up',
      alignment: 'misaligned',
    });
  });

  it('builds concise phase-aware interpretation sentences without needing UI logic', () => {
    const interpretation = buildProgramPhaseInterpretation({
      programPhaseContext: phaseContext('cut'),
      activeTarget: { goal: 'gain', kcal: 2100 },
      averageIntakeKcal: 1900,
      tdee: 2400,
      weightTrend: { ready: true, direction: 'down' },
    });

    expect(interpretation).toMatchObject({
      hasActivePhase: true,
      phaseType: 'cut',
      analysisGoal: 'cut',
      energy: {
        energyState: 'deficit',
        alignment: 'aligned',
      },
      weightTrend: {
        alignment: 'aligned',
      },
    });
    expect(interpretation.energySentence).toMatch(/active cut phase/i);
    expect(interpretation.energySentence).not.toMatch(/undefined|null/i);
  });

  it('keeps recomp wording focused on controlled calories and protein consistency', () => {
    const sentence = buildProgramPhaseEnergySentence({
      phaseType: 'recomp',
      energyAlignment: evaluateProgramPhaseEnergyAlignment({ phaseType: 'recomp', energyBalanceKcal: 125 }),
    });

    expect(sentence).toMatch(/active recomp phase/i);
    expect(sentence).toMatch(/protein consistency/i);
  });
});
