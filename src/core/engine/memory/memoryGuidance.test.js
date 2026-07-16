import { describe, expect, it } from 'vitest';
import {
  applyInsightsMemoryGuidanceToCards,
  applyTodayMemoryGuidanceToLines,
  buildBrainMemoryGuidance,
  buildTodayMemoryGuidance,
  getRecommendationMemorySupport,
} from './memoryGuidance.js';
import { BRAIN_MEMORY_TYPES } from './memoryTypes.js';

function buildMemory(patterns = []) {
  const evidence = patterns.map((pattern) => ({
    id: `evidence.memory.${pattern.type}`,
    subject: pattern.type,
  }));
  const signals = patterns.map((pattern) => ({
    id: `signal.memory.${pattern.type}`,
  }));

  return {
    confidence: 'high',
    confidenceScore: 88,
    patterns,
    evidence: {
      evidence,
      signals,
    },
  };
}

function activePattern(type, overrides = {}) {
  return {
    type,
    status: 'active',
    classification: 'risk',
    confidence: 'high',
    confidenceScore: 85,
    canInformFutureGuidance: true,
    canInfluenceGuidance: true,
    canTriggerTargetChangeAlone: false,
    ...overrides,
  };
}

describe('Brain v2 safe memory consumption', () => {
  it('exposes only active, guidance-eligible memory while preserving target safety', () => {
    const memory = buildMemory([
      activePattern(BRAIN_MEMORY_TYPES.recurringWeekendDrift),
      activePattern(BRAIN_MEMORY_TYPES.observedTdeePattern, {
        classification: 'context',
        canInformFutureGuidance: false,
        canInfluenceGuidance: false,
      }),
    ]);

    const guidance = buildBrainMemoryGuidance(memory);

    expect(guidance).toMatchObject({
      status: 'available',
      activePatternTypes: [BRAIN_MEMORY_TYPES.recurringWeekendDrift],
      primaryRiskType: BRAIN_MEMORY_TYPES.recurringWeekendDrift,
      canInfluenceGuidance: true,
      canTriggerTargetChangeAlone: false,
    });
    expect(guidance.evidenceIds).toEqual([
      `evidence.memory.${BRAIN_MEMORY_TYPES.recurringWeekendDrift}`,
    ]);
  });

  it('uses active fat-crowding memory to prefer lean recovery only when the current day supports it', () => {
    const memory = buildMemory([
      activePattern(BRAIN_MEMORY_TYPES.recurringFatCrowding),
    ]);

    const guidance = buildTodayMemoryGuidance({
      memory,
      remaining: { kcal: 420, proteinG: 35, carbsG: 55, fatG: 8 },
      state: 'constrained',
      todayDayId: '2026-04-16',
    });

    expect(guidance).toMatchObject({
      status: 'applied',
      preferredActionFamily: 'lean_recovery',
      canInfluenceGuidance: true,
      canTriggerTargetChangeAlone: false,
    });
    expect(guidance.memoryEvidenceIds).toContain(
      `evidence.memory.${BRAIN_MEMORY_TYPES.recurringFatCrowding}`
    );
  });

  it('does not consume fat-crowding memory when the current day has comfortable fat room', () => {
    const memory = buildMemory([
      activePattern(BRAIN_MEMORY_TYPES.recurringFatCrowding),
    ]);

    const guidance = buildTodayMemoryGuidance({
      memory,
      remaining: { kcal: 700, proteinG: 30, carbsG: 80, fatG: 28 },
      state: 'open',
      todayDayId: '2026-04-16',
    });

    expect(guidance).toMatchObject({
      status: 'inactive',
      preferredActionFamily: '',
      canInfluenceGuidance: false,
      canTriggerTargetChangeAlone: false,
    });
  });

  it('raises only matching Today candidate priorities and carries memory evidence', () => {
    const memory = buildMemory([
      activePattern(BRAIN_MEMORY_TYPES.recurringProteinMiss),
    ]);
    const guidance = buildTodayMemoryGuidance({
      memory,
      remaining: { kcal: 600, proteinG: 45, carbsG: 70, fatG: 20 },
      state: 'open',
    });
    const lines = applyTodayMemoryGuidanceToLines([
      { id: 'today-open-protein-gap', priority: 86, description: 'Protein remains short.' },
      { id: 'today-open-carb-room', priority: 62, description: 'Carbs remain open.' },
    ], guidance);

    expect(lines[0]).toMatchObject({
      priority: 94,
      memoryInfluenced: true,
      memoryPatternTypes: [BRAIN_MEMORY_TYPES.recurringProteinMiss],
    });
    expect(lines[0].evidenceIds).toContain(
      `evidence.memory.${BRAIN_MEMORY_TYPES.recurringProteinMiss}`
    );
    expect(lines[1]).toEqual({
      id: 'today-open-carb-room',
      priority: 62,
      description: 'Carbs remain open.',
    });
  });

  it('suppresses an outdated Today recurring pattern after memory marks it resolved', () => {
    const memory = buildMemory([
      {
        type: BRAIN_MEMORY_TYPES.recurringWeekendDrift,
        status: 'resolved',
        classification: 'risk',
        confidence: 'medium',
        confidenceScore: 60,
        canInformFutureGuidance: false,
        canInfluenceGuidance: false,
      },
    ]);

    const guidance = buildTodayMemoryGuidance({
      memory,
      remaining: { kcal: 300, proteinG: 20, carbsG: 35, fatG: 8 },
      state: 'constrained',
      todayDayId: '2026-04-17',
      recurringPattern: { patternType: 'weekend-break' },
    });

    expect(guidance).toMatchObject({
      status: 'applied',
      suppressRecurringPattern: true,
      suppressedMemoryPatternType: BRAIN_MEMORY_TYPES.recurringWeekendDrift,
      canInfluenceGuidance: true,
      canTriggerTargetChangeAlone: false,
    });
  });

  it('suppresses an outdated recurring weekend card after memory marks the pattern resolved', () => {
    const memory = buildMemory([
      {
        type: BRAIN_MEMORY_TYPES.recurringWeekendDrift,
        status: 'resolved',
        classification: 'risk',
        confidence: 'medium',
        confidenceScore: 60,
        canInformFutureGuidance: false,
        canInfluenceGuidance: false,
      },
    ]);

    const cards = applyInsightsMemoryGuidanceToCards([
      { id: 'insights-weekend-pattern', score: 83, title: 'Weekend drift' },
      { id: 'insights-calories', score: 88, title: 'Calories' },
    ], memory);

    expect(cards.map((card) => card.id)).toEqual(['insights-calories']);
  });

  it('prioritizes active Insights patterns and caps history confidence for logging gaps', () => {
    const memory = buildMemory([
      activePattern(BRAIN_MEMORY_TYPES.recurringLoggingGap),
    ]);

    const cards = applyInsightsMemoryGuidanceToCards([
      { id: 'insights-trust', score: 80, confidence: 'medium', title: 'Trust' },
      { id: 'insights-calories', score: 88, confidence: 'medium', title: 'Calories' },
    ], memory);

    expect(cards[0]).toMatchObject({
      id: 'insights-trust',
      score: 88,
      confidence: 'low',
      memoryInfluenced: true,
    });
    expect(cards[1].memoryInfluenced).toBeUndefined();
  });

  it('adds memory evidence only when it supports an independently selected recommendation', () => {
    const memory = buildMemory([
      activePattern(BRAIN_MEMORY_TYPES.recurringLoggingGap),
      activePattern(BRAIN_MEMORY_TYPES.recurringFatCrowding),
    ]);

    const support = getRecommendationMemorySupport({
      memory,
      recommendationType: 'improve_logging_first',
    });

    expect(support).toMatchObject({
      supported: true,
      memoryPatternTypes: [BRAIN_MEMORY_TYPES.recurringLoggingGap],
      canTriggerTargetChangeAlone: false,
    });
    expect(support.memoryPatternTypes).not.toContain(BRAIN_MEMORY_TYPES.recurringFatCrowding);
  });
});
