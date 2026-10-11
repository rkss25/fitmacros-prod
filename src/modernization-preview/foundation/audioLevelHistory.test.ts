import { describe, expect, it } from 'vitest';

import {
  appendAudioLevelSample,
  audioLevelBarHeight,
  createAudioLevelHistory,
  normalizeAudioLevel,
} from './audioLevelHistory';

describe('real microphone sample history', () => {
  it('converts valid dBFS readings and never manufactures missing audio', () => {
    expect(normalizeAudioLevel(undefined)).toBeNull();
    expect(normalizeAudioLevel(Number.NaN)).toBeNull();
    expect(normalizeAudioLevel(-120)).toBe(0);
    expect(normalizeAudioLevel(-60)).toBe(0);
    expect(normalizeAudioLevel(-30)).toBe(0.5);
    expect(normalizeAudioLevel(0)).toBe(1);
  });

  it('starts unmeasured and appends only actual valid readings in arrival order', () => {
    let history = createAudioLevelHistory(4);
    expect(history).toEqual([null, null, null, null]);
    history = appendAudioLevelSample(history, -60, 4);
    history = appendAudioLevelSample(history, -30, 4);
    history = appendAudioLevelSample(history, undefined, 4);
    expect(history).toEqual([null, null, 0, 0.5]);
    history = appendAudioLevelSample(history, 0, 4);
    history = appendAudioLevelSample(history, -120, 4);
    expect(history).toEqual([0, 0.5, 1, 0]);
  });

  it('maps heights directly from measured levels, without a periodic bar pattern', () => {
    expect(audioLevelBarHeight(null)).toBe(3);
    expect(audioLevelBarHeight(0)).toBe(3);
    expect(audioLevelBarHeight(0.5)).toBe(22);
    expect(audioLevelBarHeight(1)).toBe(40);
    expect(audioLevelBarHeight(0.5)).toBe(audioLevelBarHeight(0.5));
  });
});
