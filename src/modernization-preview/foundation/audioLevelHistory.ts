/**
 * A bounded history of genuine recorder-level samples for a scrolling audio gauge.
 * No sample is invented. Missing/invalid microphone readings remain unavailable.
 */
export type AudioLevelSample = number | null;

/** expo-audio metering is expressed in dBFS (0 is full scale, more negative is quieter). */
export function normalizeAudioLevel(metering: number | undefined): AudioLevelSample {
  if (typeof metering !== 'number' || !Number.isFinite(metering)) return null;
  return Math.max(0, Math.min(1, (metering + 60) / 60));
}

export function createAudioLevelHistory(count: number): AudioLevelSample[] {
  return Array.from({ length: Math.max(1, Math.floor(count)) }, () => null);
}

export function appendAudioLevelSample(
  history: readonly AudioLevelSample[],
  metering: number | undefined,
  count: number,
): AudioLevelSample[] {
  const level = normalizeAudioLevel(metering);
  if (level === null) return [...history];
  const capacity = Math.max(1, Math.floor(count));
  return [...history.slice(-(capacity - 1)), level].slice(-capacity);
}

export function audioLevelBarHeight(level: AudioLevelSample, maxHeight = 40, minimumHeight = 3): number {
  if (level === null) return minimumHeight;
  return Math.round(minimumHeight + Math.max(0, maxHeight - minimumHeight) * Math.max(0, Math.min(1, level)));
}
