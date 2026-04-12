export function buildSelectedCoreEngineInsights(engineOutput = null) {
  const insights = engineOutput?.presentation?.smartInsights;
  return Array.isArray(insights) ? insights : [];
}
