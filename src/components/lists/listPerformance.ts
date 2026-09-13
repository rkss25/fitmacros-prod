export type NativeListPerformanceProfileName = 'screen' | 'feed' | 'dense' | 'history';

export type NativeListPerformanceProfile = Readonly<{
  initialNumToRender: number;
  maxToRenderPerBatch: number;
  updateCellsBatchingPeriod: number;
  windowSize: number;
}>;

export const NATIVE_LIST_PERFORMANCE_PROFILES = Object.freeze({
  screen: Object.freeze({
    initialNumToRender: 6,
    maxToRenderPerBatch: 8,
    updateCellsBatchingPeriod: 50,
    windowSize: 7,
  }),
  feed: Object.freeze({
    initialNumToRender: 8,
    maxToRenderPerBatch: 10,
    updateCellsBatchingPeriod: 50,
    windowSize: 9,
  }),
  dense: Object.freeze({
    initialNumToRender: 10,
    maxToRenderPerBatch: 12,
    updateCellsBatchingPeriod: 40,
    windowSize: 9,
  }),
  history: Object.freeze({
    initialNumToRender: 6,
    maxToRenderPerBatch: 8,
    updateCellsBatchingPeriod: 50,
    windowSize: 7,
  }),
} as const satisfies Readonly<Record<NativeListPerformanceProfileName, NativeListPerformanceProfile>>);

export const NATIVE_LIST_WORKLOAD_PROFILES = Object.freeze({
  protectedScreen: 'screen',
  todayEntries: 'feed',
  historyDays: 'history',
  historyEntries: 'dense',
  quickLogResults: 'dense',
  mealTemplates: 'feed',
} as const satisfies Readonly<Record<string, NativeListPerformanceProfileName>>);

export function getNativeListPerformanceProfile(
  profileName: NativeListPerformanceProfileName = 'screen',
  overrides: Partial<NativeListPerformanceProfile> = {},
): NativeListPerformanceProfile {
  const profile = NATIVE_LIST_PERFORMANCE_PROFILES[profileName] ?? NATIVE_LIST_PERFORMANCE_PROFILES.screen;

  return {
    initialNumToRender: normalizePositiveInteger(
      overrides.initialNumToRender,
      profile.initialNumToRender,
    ),
    maxToRenderPerBatch: normalizePositiveInteger(
      overrides.maxToRenderPerBatch,
      profile.maxToRenderPerBatch,
    ),
    updateCellsBatchingPeriod: normalizeNonNegativeInteger(
      overrides.updateCellsBatchingPeriod,
      profile.updateCellsBatchingPeriod,
    ),
    windowSize: normalizePositiveOddInteger(overrides.windowSize, profile.windowSize),
  };
}

export function createFixedItemLayout(itemHeight: number, separatorHeight = 0) {
  const safeItemHeight = normalizePositiveNumber(itemHeight, 1);
  const safeSeparatorHeight = normalizeNonNegativeNumber(separatorHeight, 0);

  return (_data: ArrayLike<unknown> | null | undefined, index: number) => ({
    index,
    length: safeItemHeight,
    offset: (safeItemHeight + safeSeparatorHeight) * index,
  });
}

function normalizePositiveInteger(value: unknown, fallback: number) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue) || numericValue < 1) {
    return fallback;
  }
  return Math.max(1, Math.round(numericValue));
}

function normalizeNonNegativeInteger(value: unknown, fallback: number) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue) || numericValue < 0) {
    return fallback;
  }
  return Math.max(0, Math.round(numericValue));
}

function normalizePositiveOddInteger(value: unknown, fallback: number) {
  const normalizedValue = normalizePositiveInteger(value, fallback);
  return normalizedValue % 2 === 0 ? normalizedValue + 1 : normalizedValue;
}

function normalizePositiveNumber(value: unknown, fallback: number) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) && numericValue > 0 ? numericValue : fallback;
}

function normalizeNonNegativeNumber(value: unknown, fallback: number) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) && numericValue >= 0 ? numericValue : fallback;
}
