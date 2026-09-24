export function getDevicePreferenceStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}
export async function hydrateDevicePreferences() {}
