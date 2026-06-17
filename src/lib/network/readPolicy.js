function cloneFallbackValue(value) {
  if (Array.isArray(value)) {
    return [...value];
  }

  if (value && typeof value === 'object') {
    return { ...value };
  }

  return value;
}

export const criticalReadPolicies = Object.freeze({
  getUserProfile: Object.freeze({
    allowFallbackOnNetworkError: false,
    fallbackValue: null,
  }),
  getActiveTarget: Object.freeze({
    allowFallbackOnNetworkError: false,
    fallbackValue: null,
  }),
  listTemplates: Object.freeze({
    allowFallbackOnNetworkError: true,
    fallbackValue: [],
  }),
  getDaySummary: Object.freeze({
    allowFallbackOnNetworkError: true,
    fallbackValue: null,
  }),
  listDayEntries: Object.freeze({
    allowFallbackOnNetworkError: true,
    fallbackValue: [],
  }),
  listDailySummaries: Object.freeze({
    allowFallbackOnNetworkError: true,
    fallbackValue: [],
  }),
});

export function resolveReadFallbackValue(fallbackValue) {
  return cloneFallbackValue(fallbackValue);
}

// FILE: /src/lib/network/readPolicy.js
