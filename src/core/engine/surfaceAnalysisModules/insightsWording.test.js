import { describe, expect, it } from 'vitest';

import { buildInsightsWordingContext, joinInsightSentences, normalizeInsightSentenceCase } from './insightsWording.js';

describe('Insights wording helpers', () => {
  it('builds exact range, coverage, and confidence wording from range context', () => {
    const wording = buildInsightsWordingContext({
      startDate: '2026-03-02',
      endDate: '2026-03-05',
      totalDays: 4,
      loggedDays: 2,
      skippedDays: 2,
      coverage: 50,
      confidence: 'medium',
      rangeLabel: 'Mar 2–Mar 5',
    });

    expect(wording.headerPrefix).toBe('2 days analysed, 2 missing days');
    expect(wording.evidenceSentence).toBe('2 of 4 days are logged, with 2 missing. Useful signal, but keep it conditional because some days are missing.');
    expect(wording.shouldMentionConfidence).toBe(true);
  });

  it('keeps high-confidence complete ranges concise', () => {
    const wording = buildInsightsWordingContext({
      startDate: '2026-03-01',
      endDate: '2026-03-07',
      totalDays: 7,
      loggedDays: 7,
      skippedDays: 0,
      coverage: 100,
      confidence: 'high',
      rangeLabel: 'Mar 1–Mar 7',
    });

    expect(wording.headerPrefix).toBe('7 days analysed');
    expect(wording.conciseEvidence).toBe('');
    expect(wording.shouldMentionConfidence).toBe(false);
  });

  it('joins optional sentences without leaving extra spacing', () => {
    expect(joinInsightSentences(' First sentence. ', '', null, ' Second sentence. ')).toBe('First sentence. Second sentence.');
  });

  it('normalizes sentence starts without changing mid-sentence metric terms', () => {
    expect(normalizeInsightSentenceCase('protein is running low. carbs are also short.')).toBe('Protein is running low. Carbs are also short.');
    expect(joinInsightSentences('protein is running about 56g low, and carbs are about 166g low.')).toBe('Protein is running about 56g low, and carbs are about 166g low.');
  });
});
