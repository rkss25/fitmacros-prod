import { describe, expect, it } from 'vitest';

import { analyzeTodaySurface, analyzeInsightsSurface, getMetricStatus } from './surfaceAnalysis';

describe('analyzeTodaySurface', () => {
  it('treats a cut day as closed when calories are effectively gone even if carbs are still open', () => {
    const result = analyzeTodaySurface({
      todayEntriesCount: 6,
      activeTarget: {
        kcal: 2166,
        proteinG: 132,
        carbsG: 315,
        fatG: 42,
        goal: 'cut',
      },
      totals: {
        kcal: 2153,
        proteinG: 260,
        carbsG: 132,
        fatG: 65,
      },
      templates: [
        { id: 'oho', name: 'ohohoho', kcal: 125, proteinG: 10, carbsG: 10, fatG: 5 },
      ],
    });

    expect(result[0].title).toMatch(/kcal left|kcal over|no calorie room/i);
    expect(result[0].description).toMatch(/stop here|hold the deficit|calorie budget|kcal left|kcal over/i);
    // No detail line should repeat the stop-here message (that belongs only in the summary opener)
    const detailLines = result.filter((item) => !item.isSummary);
    detailLines.forEach((line) => {
      expect(line.description).not.toMatch(/stop here and protect the cut|stop here and hold the deficit/i);
    });
    // Carry-forward messaging still present in a detail line
    expect(detailLines.some((item) => /carry|tomorrow/i.test(item.description))).toBe(true);
    // Template must be suppressed on a closed day
    expect(result.some((item) => /ohohoho/i.test(item.description))).toBe(false);
  });

  it('keeps gain guidance from telling the user to leave meaningful runway unused', () => {
    const result = analyzeTodaySurface({
      todayEntriesCount: 3,
      activeTarget: {
        kcal: 3200,
        proteinG: 180,
        carbsG: 420,
        fatG: 80,
        goal: 'gain',
      },
      totals: {
        kcal: 2350,
        proteinG: 120,
        carbsG: 250,
        fatG: 50,
      },
      templates: [
        { id: 'fit', name: 'Premium Now!', kcal: 330, proteinG: 50, carbsG: 10, fatG: 10 },
      ],
    });

    expect(result[0].title).toMatch(/kcal left.*productively|kcal left.*under-fuelled/i);
    // Detail lines should focus on actionable constraints, not repeat the runway number
    expect(result.some((item) => /protein/i.test(item.description))).toBe(true);
    expect(result.some((item) => /Premium Now!/i.test(item.description))).toBe(true);
  });

  it('uses a template only when it genuinely fits the remaining runway', () => {
    const result = analyzeTodaySurface({
      todayEntriesCount: 2,
      activeTarget: {
        kcal: 2200,
        proteinG: 160,
        carbsG: 220,
        fatG: 70,
        goal: 'maintain',
      },
      totals: {
        kcal: 1400,
        proteinG: 110,
        carbsG: 120,
        fatG: 56,
      },
      templates: [
        { id: 'fit', name: 'Lean Rice Bowl', kcal: 280, proteinG: 30, carbsG: 35, fatG: 6 },
        { id: 'bad', name: 'Fried Combo', kcal: 640, proteinG: 20, carbsG: 45, fatG: 28 },
      ],
    });

    expect(result.some((item) => /Lean Rice Bowl/i.test(item.description))).toBe(true);
    expect(result.some((item) => /Fried Combo/i.test(item.description))).toBe(false);
  });


  it('does not call the day fully used when meaningful calories remain even if macros are already drifting', () => {
    const result = analyzeTodaySurface({
      todayEntriesCount: 5,
      activeTarget: {
        kcal: 2200,
        proteinG: 150,
        carbsG: 260,
        fatG: 60,
        goal: 'cut',
        tdee: 2500,
      },
      totals: {
        kcal: 1974,
        proteinG: 182,
        carbsG: 180,
        fatG: 72,
      },
      templates: [],
    });

    expect(result[0].title).not.toMatch(/fully used/i);
    expect(result[0].title).toMatch(/226 kcal left/i);
  });

  it('keeps TDEE context in the summary when calories go over budget', () => {
    const result = analyzeTodaySurface({
      todayEntriesCount: 6,
      activeTarget: {
        kcal: 2200,
        proteinG: 150,
        carbsG: 260,
        fatG: 60,
        goal: 'cut',
        tdee: 2600,
      },
      totals: {
        kcal: 2310,
        proteinG: 165,
        carbsG: 250,
        fatG: 65,
      },
      templates: [],
    });

    expect(result[0].title).toMatch(/below TDEE|above TDEE/i);
    expect(result[0].description).toMatch(/TDEE/i);
  });

  it('produces a different summary opener for cut vs gain vs maintain with the same remaining numbers', () => {
    const sharedBase = {
      todayEntriesCount: 3,
      totals: { kcal: 1600, proteinG: 100, carbsG: 180, fatG: 45 },
      templates: [],
    };
    const sharedTarget = { kcal: 2200, proteinG: 160, carbsG: 280, fatG: 65 };

    const cut = analyzeTodaySurface({ ...sharedBase, activeTarget: { ...sharedTarget, goal: 'cut' } });
    const gain = analyzeTodaySurface({ ...sharedBase, activeTarget: { ...sharedTarget, goal: 'gain' } });
    const maintain = analyzeTodaySurface({ ...sharedBase, activeTarget: { ...sharedTarget, goal: 'maintain' } });

    const cutDesc = cut[0].description;
    const gainDesc = gain[0].description;
    const maintainDesc = maintain[0].description;

    expect(cutDesc).not.toEqual(gainDesc);
    expect(cutDesc).not.toEqual(maintainDesc);
    expect(gainDesc).not.toEqual(maintainDesc);

    expect(cutDesc).toMatch(/cut|deficit/i);
    expect(gainDesc).toMatch(/gain|productive/i);
  });

  it('does not duplicate the summary opener content in the first detail line', () => {
    const result = analyzeTodaySurface({
      todayEntriesCount: 4,
      activeTarget: { kcal: 2000, proteinG: 150, carbsG: 220, fatG: 60, goal: 'maintain' },
      totals: { kcal: 1100, proteinG: 80, carbsG: 100, fatG: 30 },
      templates: [],
    });

    const summaryDesc = result[0].description;
    const detailLines = result.filter((item) => !item.isSummary);

    detailLines.forEach((line) => {
      expect(line.description).not.toEqual(summaryDesc);
    });
  });

  it('emits a statusLabel on the summary card', () => {
    const closed = analyzeTodaySurface({
      todayEntriesCount: 5,
      activeTarget: { kcal: 2000, proteinG: 150, carbsG: 220, fatG: 60, goal: 'cut' },
      totals: { kcal: 1980, proteinG: 150, carbsG: 220, fatG: 60 },
      templates: [],
    });
    expect(closed[0].statusLabel).toBe('Done');

    const onTrack = analyzeTodaySurface({
      todayEntriesCount: 3,
      activeTarget: { kcal: 2200, proteinG: 160, carbsG: 280, fatG: 65, goal: 'cut' },
      totals: { kcal: 1500, proteinG: 120, carbsG: 180, fatG: 45 },
      templates: [],
    });
    expect(onTrack[0].statusLabel).toBe('On track');

    const under = analyzeTodaySurface({
      todayEntriesCount: 2,
      activeTarget: { kcal: 3200, proteinG: 200, carbsG: 400, fatG: 80, goal: 'gain' },
      totals: { kcal: 1400, proteinG: 100, carbsG: 150, fatG: 40 },
      templates: [],
    });
    expect(under[0].statusLabel).toBe('Under');

    const over = analyzeTodaySurface({
      todayEntriesCount: 7,
      activeTarget: { kcal: 2166, proteinG: 132, carbsG: 315, fatG: 42, goal: 'cut' },
      totals: { kcal: 2520, proteinG: 270, carbsG: 180, fatG: 80 },
      templates: [],
    });
    expect(over[0].statusLabel).toBe('Over');
  });

  it('detail lines on a closed day do not include the stop-here stop-eating message', () => {
    const result = analyzeTodaySurface({
      todayEntriesCount: 4,
      activeTarget: { kcal: 2000, proteinG: 120, carbsG: 250, fatG: 55, goal: 'maintain' },
      totals: { kcal: 1960, proteinG: 120, carbsG: 250, fatG: 55 },
      templates: [],
    });

    const summary = result[0];
    const details = result.filter((item) => !item.isSummary);

    expect(summary.isSummary).toBe(true);
    expect(summary.statusLabel).toBe('Done');
    // The "stop here" message belongs only in the summary opener, not repeated in details
    details.forEach((line) => {
      expect(line.description).not.toMatch(/stop here.*finishing|finishing.*stop here/i);
      expect(line.description).not.toEqual(summary.description);
    });
  });
});

describe('analyzeInsightsSurface', () => {
  function buildDay(dayId, totals, entryCount = 3) {
    return { dayId, totals, entryCount };
  }

  const range = { startDate: '2026-03-01', endDate: '2026-03-07' };

  it('merges calorie and trust into a single clean-pattern card when both signals are positive', () => {
    // All days near target, low variance, full logging coverage
    const historyDays = [
      buildDay('2026-03-01', { kcal: 2190, proteinG: 158, carbsG: 215, fatG: 68 }),
      buildDay('2026-03-02', { kcal: 2205, proteinG: 162, carbsG: 218, fatG: 70 }),
      buildDay('2026-03-03', { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 69 }),
      buildDay('2026-03-04', { kcal: 2195, proteinG: 159, carbsG: 217, fatG: 68 }),
      buildDay('2026-03-05', { kcal: 2210, proteinG: 161, carbsG: 221, fatG: 71 }),
      buildDay('2026-03-06', { kcal: 2185, proteinG: 157, carbsG: 216, fatG: 67 }),
      buildDay('2026-03-07', { kcal: 2200, proteinG: 160, carbsG: 219, fatG: 70 }),
    ];

    const cards = analyzeInsightsSurface({
      historyDays,
      activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 },
      range,
      engineOutput: { behavior: { loggingCoverage: { score: 100 } } },
    });

    // Should produce the merged card, not both separate cards
    expect(cards.some((c) => c.id === 'insights-pattern-clean')).toBe(true);
    expect(cards.some((c) => c.id === 'insights-calories')).toBe(false);
    expect(cards.some((c) => c.id === 'insights-trust')).toBe(false);
  });

  it('suppresses the weak adaptive card when all other findings score well', () => {
    // Days with clear calorie over-target pattern and high variance — strong findings
    const historyDays = [
      buildDay('2026-03-01', { kcal: 1500, proteinG: 100, carbsG: 160, fatG: 50 }),
      buildDay('2026-03-02', { kcal: 2900, proteinG: 110, carbsG: 310, fatG: 95 }),
      buildDay('2026-03-03', { kcal: 1600, proteinG: 90, carbsG: 170, fatG: 52 }),
      buildDay('2026-03-04', { kcal: 2800, proteinG: 105, carbsG: 305, fatG: 92 }),
      buildDay('2026-03-05', { kcal: 1550, proteinG: 95, carbsG: 155, fatG: 51 }),
      buildDay('2026-03-06', { kcal: 2950, proteinG: 100, carbsG: 315, fatG: 98 }),
      buildDay('2026-03-07', { kcal: 1480, proteinG: 108, carbsG: 150, fatG: 48 }),
    ];

    const cards = analyzeInsightsSurface({
      historyDays,
      activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 },
      range,
      // No adaptive recommendation — triggers score 40 card
      engineOutput: { behavior: { loggingCoverage: { score: 100 } }, recommendations: {}, adaptive: {} },
    });

    // Weak adaptive card (score 40) must be filtered out
    expect(cards.some((c) => c.id === 'insights-adaptive-outlook')).toBe(false);
    // Strong findings should survive
    expect(cards.some((c) => c.id === 'insights-trust' || c.id === 'insights-calories')).toBe(true);
  });

  it('does not always emit the same static set of cards', () => {
    // Clean pattern scenario
    const cleanDays = [
      buildDay('2026-03-01', { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 }),
      buildDay('2026-03-02', { kcal: 2195, proteinG: 161, carbsG: 218, fatG: 69 }),
      buildDay('2026-03-03', { kcal: 2205, proteinG: 160, carbsG: 221, fatG: 71 }),
      buildDay('2026-03-04', { kcal: 2200, proteinG: 159, carbsG: 219, fatG: 70 }),
      buildDay('2026-03-05', { kcal: 2198, proteinG: 162, carbsG: 220, fatG: 70 }),
      buildDay('2026-03-06', { kcal: 2202, proteinG: 160, carbsG: 222, fatG: 71 }),
      buildDay('2026-03-07', { kcal: 2200, proteinG: 161, carbsG: 219, fatG: 70 }),
    ];

    // Noisy pattern scenario
    const noisyDays = [
      buildDay('2026-03-01', { kcal: 1400, proteinG: 80, carbsG: 150, fatG: 45 }),
      buildDay('2026-03-02', { kcal: 3100, proteinG: 120, carbsG: 340, fatG: 110 }),
      buildDay('2026-03-03', { kcal: 1350, proteinG: 75, carbsG: 140, fatG: 42 }),
      buildDay('2026-03-04', { kcal: 3000, proteinG: 115, carbsG: 330, fatG: 105 }),
      buildDay('2026-03-05', { kcal: 1450, proteinG: 85, carbsG: 155, fatG: 48 }),
      buildDay('2026-03-06', { kcal: 3050, proteinG: 118, carbsG: 335, fatG: 108 }),
      buildDay('2026-03-07', { kcal: 1400, proteinG: 82, carbsG: 148, fatG: 44 }),
    ];

    const activeTarget = { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 };
    const engineOutput = { behavior: { loggingCoverage: { score: 100 } } };

    const cleanCards = analyzeInsightsSurface({ historyDays: cleanDays, activeTarget, range, engineOutput });
    const noisyCards = analyzeInsightsSurface({ historyDays: noisyDays, activeTarget, range, engineOutput });

    const cleanIds = cleanCards.map((c) => c.id).sort();
    const noisyIds = noisyCards.map((c) => c.id).sort();

    // The two scenarios should produce different card sets
    expect(cleanIds).not.toEqual(noisyIds);
  });

  it('adaptive card does not surface alignment-judgment language when recommendation type is consider_revised_recommendation', () => {
    const historyDays = [
      buildDay('2026-03-01', { kcal: 2100, proteinG: 155, carbsG: 210, fatG: 68 }),
      buildDay('2026-03-02', { kcal: 2150, proteinG: 158, carbsG: 215, fatG: 67 }),
      buildDay('2026-03-03', { kcal: 2180, proteinG: 160, carbsG: 218, fatG: 70 }),
      buildDay('2026-03-04', { kcal: 2120, proteinG: 156, carbsG: 212, fatG: 69 }),
      buildDay('2026-03-05', { kcal: 2160, proteinG: 159, carbsG: 216, fatG: 68 }),
      buildDay('2026-03-06', { kcal: 2140, proteinG: 157, carbsG: 213, fatG: 67 }),
      buildDay('2026-03-07', { kcal: 2170, proteinG: 161, carbsG: 217, fatG: 69 }),
    ];

    const cards = analyzeInsightsSurface({
      historyDays,
      activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 },
      range,
      engineOutput: {
        behavior: { loggingCoverage: { score: 90 } },
        adaptive: {
          recommendation: {
            type: 'consider_revised_recommendation',
            rationale: 'Current targets remain viable, but they are meaningfully misaligned from the engine recommendation.',
            confidence: { label: 'moderate' },
          },
          targetAnalysis: { confidence: { label: 'moderate' } },
        },
      },
    });

    const adaptiveCard = cards.find((c) => c.id === 'insights-adaptive-outlook');
    if (adaptiveCard) {
      // Must not mention the engine recommendation or alignment pressure
      expect(adaptiveCard.description).not.toMatch(/engine recommendation|misaligned from|move back toward/i);
    }
    // The card either doesn't appear (suppressed) or appears with execution-based language
  });

  it('adaptive card shows execution-vs-goal language when trend data is available', () => {
    const historyDays = [
      buildDay('2026-03-01', { kcal: 1900, proteinG: 150, carbsG: 200, fatG: 62 }),
      buildDay('2026-03-02', { kcal: 1950, proteinG: 155, carbsG: 205, fatG: 64 }),
      buildDay('2026-03-03', { kcal: 1920, proteinG: 152, carbsG: 202, fatG: 63 }),
      buildDay('2026-03-04', { kcal: 1880, proteinG: 148, carbsG: 198, fatG: 61 }),
      buildDay('2026-03-05', { kcal: 1910, proteinG: 151, carbsG: 201, fatG: 62 }),
      buildDay('2026-03-06', { kcal: 1930, proteinG: 153, carbsG: 203, fatG: 63 }),
      buildDay('2026-03-07', { kcal: 1900, proteinG: 150, carbsG: 200, fatG: 62 }),
    ];

    const cards = analyzeInsightsSurface({
      historyDays,
      activeTarget: { kcal: 2000, proteinG: 160, carbsG: 220, fatG: 65, goal: 'cut' },
      range,
      engineOutput: {
        behavior: { loggingCoverage: { score: 100 } },
        adaptive: {
          recommendation: { type: 'keep_current_target', confidence: { label: 'moderate' } },
          targetAnalysis: {
            confidence: { label: 'moderate' },
            weightTrend: { direction: 'down', ready: true },
          },
        },
        targets: { active: { goal: 'cut' } },
      },
    });

    const adaptiveCard = cards.find((c) => c.id === 'insights-adaptive-outlook');
    expect(adaptiveCard).toBeDefined();
    // Should describe execution vs the user's target/goal, not system alignment
    expect(adaptiveCard.description).toMatch(/cut|target|execution|trend|weigh/i);
    expect(adaptiveCard.description).not.toMatch(/engine recommendation|misaligned|move back/i);
  });
});

describe('getMetricStatus', () => {
  it('returns On target when actual is within 5% of target', () => {
    expect(getMetricStatus({ actual: 2050, target: 2100 }).label).toBe('On target');
  });

  it('returns Over when actual exceeds target', () => {
    expect(getMetricStatus({ actual: 2200, target: 2000 }).label).toBe('Over');
  });

  it('returns Close when deviation is between 5% and 15%', () => {
    expect(getMetricStatus({ actual: 1850, target: 2100 }).label).toBe('Close');
  });

  it('returns Under when deviation exceeds 15%', () => {
    expect(getMetricStatus({ actual: 100, target: 2100 }).label).toBe('Under');
  });

  it('returns No data when target is zero', () => {
    expect(getMetricStatus({ actual: 500, target: 0 }).label).toBe('No data');
  });

  it('provides consistent shape for all statuses', () => {
    const statuses = [
      getMetricStatus({ actual: 2050, target: 2100 }),
      getMetricStatus({ actual: 2200, target: 2000 }),
      getMetricStatus({ actual: 1850, target: 2100 }),
      getMetricStatus({ actual: 100, target: 2100 }),
      getMetricStatus({ actual: 0, target: 0 }),
    ];

    for (const status of statuses) {
      expect(status).toHaveProperty('label');
      expect(status).toHaveProperty('color');
      expect(status).toHaveProperty('background');
      expect(status).toHaveProperty('borderColor');
    }
  });
});