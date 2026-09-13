export type NativeAnalyticsParams = Record<string, string | number | boolean>;

function scalarize(value: unknown): string | number | boolean | null {
  if (typeof value === 'string') return value.slice(0, 100);
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'boolean') return value;
  if (value === null || value === undefined) return null;
  if (Array.isArray(value)) return value.slice(0, 10).map((item) => String(item ?? '')).join(',').slice(0, 100);
  if (typeof value === 'object') {
    try { return JSON.stringify(value).slice(0, 100); } catch { return null; }
  }
  return String(value).slice(0, 100);
}

export function normalizeNativeAnalyticsParams(payload: Record<string, unknown> = {}): NativeAnalyticsParams {
  const result: NativeAnalyticsParams = {};
  Object.entries(payload).forEach(([key, value]) => {
    if (!key || key === 'userId') return;
    const normalized = scalarize(value);
    if (normalized !== null) result[key.slice(0, 40)] = normalized;
  });
  return result;
}
