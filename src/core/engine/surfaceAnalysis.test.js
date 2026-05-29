import { buildRecurringPatternCard as buildSurfaceRecurringPatternCard } from './surfaceAnalysisModules/recurringPatterns.js';
import { buildRecurringPatternCard as buildKernelRecurringPatternCard } from './brainKernel/recurringPatterns.js';
import { classifyCorrectionActionFamily } from './brainKernel/correctionFamilies.js';

import { describe, expect, it } from 'vitest';

import { analyzeTodaySurface, analyzeInsightsSurface, getMetricStatus } from './surfaceAnalysis';


describe('correction-family kernel ownership', () => {
  it('keeps constrained room carry-forward kernel-owned without changing the chosen family', () => {
    expect(
      classifyCorrectionActionFamily({
        state: 'constrained',
        goal: 'maintain',
        remainingKcal: 315,
        proteinGap: -30,
        fatGap: 10,
        shouldDeferConstrainedRoom: true,
      })
    ).toBe('defer_to_tomorrow');
  });

  it('lets a crowding pattern stay on lean recovery when correction memory agrees', () => {
    expect(
      classifyCorrectionActionFamily({
        state: 'open',
        goal: 'cut',
        remainingKcal: 420,
        proteinGap: 18,
        fatGap: 0,
        recurringPatternType: 'protein-carb-crowding',
        hasRecurringPatternLine: true,
        correctionMemory: {
          preferredActionFamily: 'lean_recovery',
        },
      })
    ).toBe('lean_recovery');
  });

  it('keeps gain-specific productive completion ahead of non-applicable carry bias', () => {
    expect(
      classifyCorrectionActionFamily({
        state: 'open',
        goal: 'gain',
        remainingKcal: 450,
        proteinGap: 40,
        fatGap: 0,
        correctionMemory: {
          preferredActionFamily: 'defer_to_tomorrow',
        },
      })
    ).toBe('productive_completion');
  });
});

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


  it('carries paper-only room into tomorrow instead of forcing a token template on a constrained day', () => {
    const result = analyzeTodaySurface({
      todayEntriesCount: 5,
      activeTarget: {
        kcal: 2200,
        proteinG: 160,
        carbsG: 260,
        fatG: 60,
        goal: 'maintain',
      },
      totals: {
        kcal: 1885,
        proteinG: 190,
        carbsG: 120,
        fatG: 50,
      },
      templates: [
        { id: 'token', name: 'Token Wrap', kcal: 140, proteinG: 8, carbsG: 22, fatG: 4 },
      ],
    });

    expect(result[0].title).toMatch(/paper room|clean stop/i);
    expect(result[0].description).toMatch(/tomorrow|token finish/i);
    expect(result.some((item) => /Token Wrap/i.test(item.description))).toBe(false);
    expect(result.some((item) => /tomorrow|carry/i.test(item.description))).toBe(true);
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



  it('uses TDEE-first framing in the closed-day opener when explicit TDEE is missing', () => {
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
        kcal: 2310,
        proteinG: 270,
        carbsG: 150,
        fatG: 70,
      },
      templates: [],
    });

    expect(result[0].title).toMatch(/TDEE/i);
    expect(result[0].description).toMatch(/TDEE/i);
  });

  it('keeps the closed-day opener distinct from the protein and fat overshoot detail line', () => {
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
        kcal: 2310,
        proteinG: 270,
        carbsG: 150,
        fatG: 70,
      },
      templates: [],
    });

    expect(result[0].description).toMatch(/TDEE/i);
    expect(result.some((item) => !item.isSummary && /Protein is already about 138 g over target and fat is about 28 g over/i.test(item.description))).toBe(true);
    expect(result[0].description).not.toMatch(/protein is already|fat is about/i);
  });



  it('uses TDEE-first wording in the closed over-budget opener instead of repeating macro overshoot first', () => {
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
        kcal: 2310,
        proteinG: 270,
        carbsG: 150,
        fatG: 70,
      },
      templates: [],
    });

    expect(result[0].description).toMatch(/below TDEE|above TDEE/i);
    expect(result[0].description).not.toMatch(/protein is already|fat is about/i);
  });

  it('surfaces repeated protein-heavy / carb-light behavior in Today when the current day is drifting the same way', () => {
    const historyDays = [
      { dayId: '2026-03-01', totals: { kcal: 2320, proteinG: 236, carbsG: 152, fatG: 70 }, entryCount: 3 },
      { dayId: '2026-03-02', totals: { kcal: 2310, proteinG: 234, carbsG: 150, fatG: 69 }, entryCount: 3 },
      { dayId: '2026-03-03', totals: { kcal: 2335, proteinG: 238, carbsG: 151, fatG: 71 }, entryCount: 3 },
      { dayId: '2026-03-04', totals: { kcal: 2305, proteinG: 235, carbsG: 149, fatG: 69 }, entryCount: 3 },
      { dayId: '2026-03-05', totals: { kcal: 2340, proteinG: 239, carbsG: 153, fatG: 72 }, entryCount: 3 },
      { dayId: '2026-03-06', totals: { kcal: 2325, proteinG: 237, carbsG: 150, fatG: 70 }, entryCount: 3 },
      { dayId: '2026-03-07', totals: { kcal: 2330, proteinG: 236, carbsG: 151, fatG: 71 }, entryCount: 3 },
    ];

    const result = analyzeTodaySurface({
      todayEntriesCount: 4,
      activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70, goal: 'maintain' },
      totals: { kcal: 1680, proteinG: 206, carbsG: 140, fatG: 58 },
      templates: [],
      historyDays,
      todayDayId: '2026-03-08',
    });

    const recurring = result.find((item) => item.id === 'today-recurring-pattern');
    expect(recurring).toBeDefined();
    expect(recurring.description).toMatch(/same protein-heavy \/ carb-light pattern again/i);
    expect(result.some((item) => item.id === 'today-open-carb-room' || item.id === 'today-carb-flexibility')).toBe(false);
  });

  it('chooses a lean recovery action family when recurring protein-heavy drift is active', () => {
    const historyDays = [
      { dayId: '2026-03-01', totals: { kcal: 2320, proteinG: 236, carbsG: 152, fatG: 70 }, entryCount: 3 },
      { dayId: '2026-03-02', totals: { kcal: 2310, proteinG: 234, carbsG: 150, fatG: 69 }, entryCount: 3 },
      { dayId: '2026-03-03', totals: { kcal: 2335, proteinG: 238, carbsG: 151, fatG: 71 }, entryCount: 3 },
      { dayId: '2026-03-04', totals: { kcal: 2305, proteinG: 235, carbsG: 149, fatG: 69 }, entryCount: 3 },
      { dayId: '2026-03-05', totals: { kcal: 2340, proteinG: 239, carbsG: 153, fatG: 72 }, entryCount: 3 },
      { dayId: '2026-03-06', totals: { kcal: 2325, proteinG: 237, carbsG: 150, fatG: 70 }, entryCount: 3 },
      { dayId: '2026-03-07', totals: { kcal: 2330, proteinG: 236, carbsG: 151, fatG: 71 }, entryCount: 3 },
    ];

    const result = analyzeTodaySurface({
      todayEntriesCount: 4,
      activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70, goal: 'maintain' },
      totals: { kcal: 1680, proteinG: 206, carbsG: 140, fatG: 58 },
      templates: [],
      historyDays,
      todayDayId: '2026-03-08',
    });

    expect(result[0].description).toMatch(/leaner carb-supportive finish|protein-led choice/i);
    const actionLine = result.find((item) => item.id === 'today-action-family');
    expect(actionLine?.description).toMatch(/leaner carb-supportive choice|same macro tradeoff again/i);
    expect(actionLine?.description).toMatch(/clearest move now|best move now/i);
  });

  it('prefers productive completion on gain days with meaningful runway left', () => {
    const result = analyzeTodaySurface({
      todayEntriesCount: 3,
      activeTarget: { kcal: 3200, proteinG: 190, carbsG: 420, fatG: 80, goal: 'gain' },
      totals: { kcal: 2280, proteinG: 118, carbsG: 245, fatG: 46 },
      templates: [
        { id: 'gain-bowl', name: 'Gain Bowl', kcal: 420, proteinG: 28, carbsG: 58, fatG: 10 },
      ],
    });

    expect(result[0].description).toMatch(/real finishing meal|runway unused|productive/i);
    expect(result.find((item) => item.id === 'today-action-family')?.description).toMatch(/real finishing meal|under-fuelled/i);
    expect(result.some((item) => /Gain Bowl/i.test(item.description))).toBe(true);
  });

  it('suppresses protein-led templates when the repeated protein-heavy pattern is already active', () => {
    const historyDays = [
      { dayId: '2026-03-01', totals: { kcal: 2320, proteinG: 236, carbsG: 152, fatG: 70 }, entryCount: 3 },
      { dayId: '2026-03-02', totals: { kcal: 2310, proteinG: 234, carbsG: 150, fatG: 69 }, entryCount: 3 },
      { dayId: '2026-03-03', totals: { kcal: 2335, proteinG: 238, carbsG: 151, fatG: 71 }, entryCount: 3 },
      { dayId: '2026-03-04', totals: { kcal: 2305, proteinG: 235, carbsG: 149, fatG: 69 }, entryCount: 3 },
      { dayId: '2026-03-05', totals: { kcal: 2340, proteinG: 239, carbsG: 153, fatG: 72 }, entryCount: 3 },
      { dayId: '2026-03-06', totals: { kcal: 2325, proteinG: 237, carbsG: 150, fatG: 70 }, entryCount: 3 },
      { dayId: '2026-03-07', totals: { kcal: 2330, proteinG: 236, carbsG: 151, fatG: 71 }, entryCount: 3 },
    ];

    const result = analyzeTodaySurface({
      todayEntriesCount: 4,
      activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70, goal: 'maintain' },
      totals: { kcal: 1680, proteinG: 206, carbsG: 140, fatG: 58 },
      templates: [
        { id: 'protein-box', name: 'Protein Box', kcal: 250, proteinG: 34, carbsG: 12, fatG: 6 },
        { id: 'rice-cup', name: 'Rice Cup', kcal: 210, proteinG: 8, carbsG: 42, fatG: 3 },
      ],
      historyDays,
      todayDayId: '2026-03-08',
    });

    expect(result.some((item) => /Protein Box/i.test(item.description))).toBe(false);
    expect(result.some((item) => /Rice Cup/i.test(item.description))).toBe(true);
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
      range: { startDate: '2026-03-01', endDate: '2026-03-07' },
      engineOutput: { behavior: { loggingCoverage: { score: 100 } } },
    });

    // Should produce the merged card, not both separate cards
    expect(cards.some((c) => c.id === 'insights-pattern-clean')).toBe(true);
    expect(cards.some((c) => c.id === 'insights-calories')).toBe(false);
    expect(cards.some((c) => c.id === 'insights-trust')).toBe(false);
  });


  it('uses the shared range context so missing days are counted in Insights confidence wording', () => {
    const cards = analyzeInsightsSurface({
      historyDays: [
        buildDay('2026-03-02', { kcal: 2300, proteinG: 150, carbsG: 230, fatG: 75 }),
        buildDay('2026-03-04', { kcal: 2100, proteinG: 145, carbsG: 210, fatG: 68 }),
      ],
      activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70, goal: 'maintain' },
      range: { startDate: '2026-03-01', endDate: '2026-03-05' },
      engineOutput: { behavior: { loggingCoverage: { score: 50 } } },
    });

    const trustCard = cards.find((card) => card.id === 'insights-trust');
    expect(trustCard?.description).toMatch(/2 of 4 days are logged/i);
    expect(cards[0].title).toMatch(/2 days analysed/i);
  });



  it('uses concise range-aware wording without repeating the date in every finding', () => {
    const cards = analyzeInsightsSurface({
      historyDays: [
        buildDay('2026-03-01', { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 }),
        buildDay('2026-03-02', { kcal: 2195, proteinG: 161, carbsG: 218, fatG: 69 }),
        buildDay('2026-03-03', { kcal: 2205, proteinG: 160, carbsG: 221, fatG: 71 }),
        buildDay('2026-03-04', { kcal: 2200, proteinG: 159, carbsG: 219, fatG: 70 }),
        buildDay('2026-03-05', { kcal: 2198, proteinG: 162, carbsG: 220, fatG: 70 }),
        buildDay('2026-03-06', { kcal: 2202, proteinG: 160, carbsG: 222, fatG: 71 }),
        buildDay('2026-03-07', { kcal: 2200, proteinG: 161, carbsG: 219, fatG: 70 }),
      ],
      activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70, goal: 'maintain' },
      range: { startDate: '2026-03-01', endDate: '2026-03-07' },
      engineOutput: { behavior: { loggingCoverage: { score: 100 } } },
    });

    expect(cards[0].title).toMatch(/7 days analysed/i);
    expect(cards[0].title).not.toMatch(/Mar 1–Mar 7/i);
    expect(cards[0].title).not.toMatch(/lately|recent period/i);
    expect(cards.find((card) => card.id === 'insights-pattern-clean')?.description).not.toMatch(/7 of 7 days|7 logged days|Mar 1–Mar 7/i);
  });

  it('keeps Insights finding descriptions sentence-cased', () => {
    const cards = analyzeInsightsSurface({
      historyDays: [
        buildDay('2026-03-01', { kcal: 1200, proteinG: 98, carbsG: 111, fatG: 51 }),
        buildDay('2026-03-02', { kcal: 1380, proteinG: 98, carbsG: 111, fatG: 51 }),
      ],
      activeTarget: { kcal: 2165, proteinG: 154, carbsG: 277, fatG: 49, goal: 'cut' },
      range: { startDate: '2026-03-01', endDate: '2026-03-02' },
      engineOutput: { behavior: { loggingCoverage: { score: 100 } } },
    });

    const descriptions = cards
      .filter((card) => !card.isSummary && card.description)
      .map((card) => card.description);

    expect(descriptions.length).toBeGreaterThan(0);
    descriptions.forEach((description) => {
      expect(description).not.toMatch(/^[a-z]/);
      expect(description).not.toMatch(/\.\s+[a-z]/);
    });
    expect(cards.find((card) => card.id === 'insights-macro-balance')?.description).toMatch(/^Protein is/);
  });

  it('uses cautious confidence wording when range coverage is low', () => {
    const cards = analyzeInsightsSurface({
      historyDays: [
        buildDay('2026-03-02', { kcal: 2300, proteinG: 120, carbsG: 260, fatG: 70 }),
        buildDay('2026-03-06', { kcal: 2500, proteinG: 125, carbsG: 280, fatG: 78 }),
        buildDay('2026-03-08', { kcal: 2400, proteinG: 118, carbsG: 270, fatG: 76 }),
      ],
      activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70, goal: 'maintain' },
      range: { startDate: '2026-03-01', endDate: '2026-03-10' },
      engineOutput: { behavior: { loggingCoverage: { score: 33 } } },
    });

    expect(cards[0].title).toMatch(/3 days analysed, 6 missing days/i);
    expect(cards[0].title).not.toMatch(/Mar 2–Mar 10/i);
    expect(cards.some((card) => /Confidence is low|early signal rather than a firm pattern/i.test(card.description || ''))).toBe(true);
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
      range: { startDate: '2026-03-01', endDate: '2026-03-07' },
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
      range: { startDate: '2026-03-01', endDate: '2026-03-07' },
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
      range: { startDate: '2026-03-01', endDate: '2026-03-07' },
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


  it('suppresses protein-specific insight when macro balance already tells the stronger protein story', () => {
    const historyDays = [
      buildDay('2026-03-01', { kcal: 2320, proteinG: 198, carbsG: 205, fatG: 82 }),
      buildDay('2026-03-02', { kcal: 2290, proteinG: 194, carbsG: 208, fatG: 80 }),
      buildDay('2026-03-03', { kcal: 2310, proteinG: 196, carbsG: 210, fatG: 81 }),
      buildDay('2026-03-04', { kcal: 2285, proteinG: 193, carbsG: 204, fatG: 79 }),
      buildDay('2026-03-05', { kcal: 2305, proteinG: 197, carbsG: 209, fatG: 80 }),
      buildDay('2026-03-06', { kcal: 2335, proteinG: 199, carbsG: 212, fatG: 83 }),
      buildDay('2026-03-07', { kcal: 2295, proteinG: 195, carbsG: 207, fatG: 80 }),
    ];

    const cards = analyzeInsightsSurface({
      historyDays,
      activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70, goal: 'maintain' },
      range: { startDate: '2026-03-01', endDate: '2026-03-07' },
      engineOutput: { behavior: { loggingCoverage: { score: 100 } } },
    });

    expect(cards.some((c) => c.id === 'insights-macro-balance')).toBe(true);
    expect(cards.some((c) => c.id === 'insights-protein-adherence')).toBe(false);
  });
});



it('elevates a repeated protein-heavy and carb-light pattern into its own insight story', () => {
  const mk = (dayId, totals, entryCount = 3) => ({ dayId, totals, entryCount });
  const historyDays = [
    mk('2026-03-01', { kcal: 2350, proteinG: 235, carbsG: 150, fatG: 70 }),
    mk('2026-03-02', { kcal: 2320, proteinG: 240, carbsG: 152, fatG: 71 }),
    mk('2026-03-03', { kcal: 2335, proteinG: 238, carbsG: 149, fatG: 72 }),
    mk('2026-03-04', { kcal: 2315, proteinG: 236, carbsG: 151, fatG: 70 }),
    mk('2026-03-05', { kcal: 2340, proteinG: 239, carbsG: 153, fatG: 71 }),
    mk('2026-03-06', { kcal: 2360, proteinG: 241, carbsG: 150, fatG: 72 }),
    mk('2026-03-07', { kcal: 2330, proteinG: 237, carbsG: 151, fatG: 71 }),
  ];

  const cards = analyzeInsightsSurface({
    historyDays,
    activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70, goal: 'maintain' },
    range: { startDate: '2026-03-01', endDate: '2026-03-07' },
    engineOutput: { behavior: { loggingCoverage: { score: 100 } } },
  });

  expect(cards.some((card) => card.id === 'insights-recurring-pattern')).toBe(true);
  const recurring = cards.find((card) => card.id === 'insights-recurring-pattern');
  expect(recurring.title).toMatch(/default pattern|repeated/i);
  expect(cards[0].title).toMatch(/protein-heavy \/ carb-light/i);
  expect(cards.some((card) => card.id === 'insights-protein-adherence')).toBe(false);
  expect(cards.some((card) => card.id === 'insights-macro-balance')).toBe(false);
});

it('lets a repeated weekend break pattern suppress the weaker generic weekend card', () => {
  const mk = (dayId, totals, entryCount = 3) => ({ dayId, totals, entryCount });
  const historyDays = [
    mk('2026-03-03', { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 }),
    mk('2026-03-04', { kcal: 2210, proteinG: 161, carbsG: 222, fatG: 71 }),
    mk('2026-03-05', { kcal: 2190, proteinG: 158, carbsG: 218, fatG: 69 }),
    mk('2026-03-06', { kcal: 2750, proteinG: 170, carbsG: 290, fatG: 80 }),
    mk('2026-03-07', { kcal: 2820, proteinG: 172, carbsG: 300, fatG: 84 }),
    mk('2026-03-10', { kcal: 2230, proteinG: 160, carbsG: 224, fatG: 70 }),
    mk('2026-03-11', { kcal: 2215, proteinG: 159, carbsG: 221, fatG: 70 }),
    mk('2026-03-12', { kcal: 2205, proteinG: 160, carbsG: 220, fatG: 69 }),
    mk('2026-03-13', { kcal: 2780, proteinG: 171, carbsG: 294, fatG: 81 }),
    mk('2026-03-14', { kcal: 2850, proteinG: 173, carbsG: 302, fatG: 85 }),
  ];

  const cards = analyzeInsightsSurface({
    historyDays,
    activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70, goal: 'maintain' },
    range: { startDate: '2026-03-03', endDate: '2026-03-14' },
    engineOutput: { behavior: { loggingCoverage: { score: 100 } } },
  });

  expect(cards.some((card) => card.id === 'insights-recurring-pattern')).toBe(true);
  expect(cards[0].title).toMatch(/weekend break pattern/i);
  expect(cards.some((card) => card.id === 'insights-weekend-pattern')).toBe(false);
});

it('uses the same recurring-pattern memory source for Today and Insights', () => {
  const mk = (dayId, totals, entryCount = 3) => ({ dayId, totals, entryCount });
  const historyDays = [
    mk('2026-03-01', { kcal: 2350, proteinG: 235, carbsG: 150, fatG: 70 }),
    mk('2026-03-02', { kcal: 2320, proteinG: 240, carbsG: 152, fatG: 71 }),
    mk('2026-03-03', { kcal: 2335, proteinG: 238, carbsG: 149, fatG: 72 }),
    mk('2026-03-04', { kcal: 2315, proteinG: 236, carbsG: 151, fatG: 70 }),
    mk('2026-03-05', { kcal: 2340, proteinG: 239, carbsG: 153, fatG: 71 }),
    mk('2026-03-06', { kcal: 2360, proteinG: 241, carbsG: 150, fatG: 72 }),
    mk('2026-03-07', { kcal: 2330, proteinG: 237, carbsG: 151, fatG: 71 }),
  ];

  const activeTarget = { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70, goal: 'maintain' };
  const insights = analyzeInsightsSurface({
    historyDays,
    activeTarget,
    range: { startDate: '2026-03-01', endDate: '2026-03-07' },
    engineOutput: { behavior: { loggingCoverage: { score: 100 } } },
  });
  const today = analyzeTodaySurface({
    todayEntriesCount: 4,
    activeTarget,
    totals: { kcal: 1700, proteinG: 205, carbsG: 142, fatG: 60 },
    templates: [],
    historyDays,
    todayDayId: '2026-03-08',
  });

  const recurringInsight = insights.find((card) => card.id === 'insights-recurring-pattern');
  const recurringToday = today.find((card) => card.id === 'today-recurring-pattern');

  expect(recurringInsight?.patternType).toBe('protein-carb-crowding');
  expect(insights[0].title).toMatch(/protein-heavy \/ carb-light/i);
  expect(recurringToday?.description).toMatch(/protein-heavy \/ carb-light pattern again/i);
});

  it('adds calibrated confidence language to recurring-pattern insight stories', () => {
    const historyDays = [
      { dayId: '2026-03-01', totals: { kcal: 2320, proteinG: 236, carbsG: 152, fatG: 70 }, entryCount: 3 },
      { dayId: '2026-03-02', totals: { kcal: 2310, proteinG: 234, carbsG: 150, fatG: 69 }, entryCount: 3 },
      { dayId: '2026-03-03', totals: { kcal: 2335, proteinG: 238, carbsG: 151, fatG: 71 }, entryCount: 3 },
      { dayId: '2026-03-04', totals: { kcal: 2305, proteinG: 235, carbsG: 149, fatG: 69 }, entryCount: 3 },
      { dayId: '2026-03-05', totals: { kcal: 2340, proteinG: 239, carbsG: 153, fatG: 72 }, entryCount: 3 },
      { dayId: '2026-03-06', totals: { kcal: 2325, proteinG: 237, carbsG: 150, fatG: 70 }, entryCount: 3 },
      { dayId: '2026-03-07', totals: { kcal: 2330, proteinG: 236, carbsG: 151, fatG: 71 }, entryCount: 3 },
    ];

    const cards = analyzeInsightsSurface({
      historyDays,
      activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70, goal: 'maintain' },
      range: { startDate: '2026-03-01', endDate: '2026-03-07' },
      engineOutput: { behavior: { loggingCoverage: { score: 100 } } },
    });

    const recurring = cards.find((card) => card.id === 'insights-recurring-pattern');
    expect(recurring?.description).toMatch(/established rather than incidental|credible signal/i);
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
})
  it('keeps lean-recovery as the main story and suppresses weaker duplicate support lines', () => {
    const result = analyzeTodaySurface({
      totals: { kcal: 1480, proteinG: 165, carbsG: 70, fatG: 42 },
      activeTarget: { kcal: 2000, proteinG: 140, carbsG: 180, fatG: 60, goal: 'maintain', tdee: 2350 },
      todayEntriesCount: 4,
      historyDays: [
        { dayId: '2026-04-01', totals: { kcal: 1980, proteinG: 172, carbsG: 96, fatG: 56 } },
        { dayId: '2026-04-03', totals: { kcal: 2010, proteinG: 168, carbsG: 102, fatG: 58 } },
        { dayId: '2026-04-05', totals: { kcal: 2040, proteinG: 174, carbsG: 98, fatG: 57 } },
      ],
      todayDayId: '2026-04-12',
    });

    const actionLine = result.find((item) => item.id === 'today-action-family');
    expect(actionLine?.description).toMatch(/coherent|secondary note|controlled and deliberate/i);
    expect(actionLine?.description).toMatch(/main story|coherent|secondary note|controlled and deliberate/i);
    expect(result.some((item) => item.id === 'today-open-carb-room')).toBe(false);
  });
;

describe('brain kernel recurring-pattern ownership', () => {
  it('keeps surface recurring-pattern exports aligned to the kernel owner', () => {
    const args = {
      loggedDays: [
        { dayId: '2026-04-01', totals: { kcal: 2200, proteinG: 180, carbsG: 90, fatG: 60 } },
        { dayId: '2026-04-02', totals: { kcal: 2180, proteinG: 176, carbsG: 92, fatG: 58 } },
        { dayId: '2026-04-03', totals: { kcal: 2250, proteinG: 182, carbsG: 88, fatG: 61 } },
        { dayId: '2026-04-04', totals: { kcal: 2275, proteinG: 185, carbsG: 85, fatG: 62 } },
        { dayId: '2026-04-05', totals: { kcal: 2210, proteinG: 179, carbsG: 91, fatG: 59 } },
      ],
      activeTarget: { kcal: 2000, proteinG: 140, carbsG: 160, fatG: 55 },
      goal: 'cut',
    };

    expect(buildSurfaceRecurringPatternCard(args)).toEqual(buildKernelRecurringPatternCard(args));
  });
});

describe('analyzeInsightsSurface program phase awareness', () => {
  function mk(dayId, kcal = 1900) {
    return { dayId, totals: { kcal, proteinG: 170, carbsG: 190, fatG: 60 }, entryCount: 3 };
  }

  const sevenDays = [
    mk('2026-05-01'),
    mk('2026-05-02'),
    mk('2026-05-03'),
    mk('2026-05-04'),
    mk('2026-05-05'),
    mk('2026-05-06'),
    mk('2026-05-07'),
  ];

  it('describes a logged deficit as aligned when the active phase is cut', () => {
    const cards = analyzeInsightsSurface({
      historyDays: sevenDays,
      activeTarget: { kcal: 2100, proteinG: 170, carbsG: 220, fatG: 65, goal: 'maintain' },
      range: { startDate: '2026-05-01', endDate: '2026-05-07' },
      engineOutput: {
        physiology: { tdee: 2400 },
        behavior: { loggingCoverage: { score: 100 } },
        context: {
          programPhase: {
            hasActivePhase: true,
            phaseType: 'cut',
            phaseLabel: 'cut',
          },
        },
      },
    });

    const adaptiveCard = cards.find((card) => card.id === 'insights-adaptive-outlook');
    expect(adaptiveCard).toBeDefined();
    expect(adaptiveCard.description).toMatch(/active cut phase/i);
    expect(adaptiveCard.description).toMatch(/aligned with the phase intent/i);
    expect(adaptiveCard.tone).toBe('positive');
  });

  it('warns when the same logged deficit works against an active gain phase', () => {
    const cards = analyzeInsightsSurface({
      historyDays: sevenDays,
      activeTarget: { kcal: 2800, proteinG: 170, carbsG: 330, fatG: 80, goal: 'gain' },
      range: { startDate: '2026-05-01', endDate: '2026-05-07' },
      engineOutput: {
        physiology: { tdee: 2400 },
        behavior: { loggingCoverage: { score: 100 } },
        context: {
          programPhase: {
            hasActivePhase: true,
            phaseType: 'gain',
            phaseLabel: 'gain',
          },
        },
      },
    });

    const adaptiveCard = cards.find((card) => card.id === 'insights-adaptive-outlook');
    expect(adaptiveCard).toBeDefined();
    expect(adaptiveCard.description).toMatch(/active gain phase/i);
    expect(adaptiveCard.description).toMatch(/working against the phase intent/i);
    expect(adaptiveCard.tone).toBe('warning');
  });
});
