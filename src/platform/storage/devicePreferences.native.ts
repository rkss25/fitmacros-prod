import storageService from './storageService.native';

// Only non-sensitive, device-scoped preferences. Never stores credentials or food data.
const keys = ['theme', 'accent', 'dashboard-log-expanded', 'dashboard-highlight-widgets', 'dashboard-hero-widgets', 'fitmacros.templateManagementUsage', 'fitmacros.history.expandedDayId', 'fitmacros.history.resultsExpanded'];
const cache = new Map<string, string>();
const writes = new Map<string, Promise<void>>();
let hydration: Promise<void> | undefined;
function persist(key: string, value: string | null) {
  const previous = writes.get(key) || Promise.resolve();
  const next = previous.then(async () => {
    if (value === null) await storageService.implementation?.removeItem(key);
    else await storageService.implementation?.setItem(key, value);
  }).catch(() => {});
  writes.set(key, next);
  void next.finally(() => { if (writes.get(key) === next) writes.delete(key); });
}
const storage = {
  getItem: (key: string) => cache.get(key) ?? null,
  setItem(key: string, value: string) { cache.set(key, value); persist(key, value); },
  removeItem(key: string) { cache.delete(key); persist(key, null); },
};
export function getDevicePreferenceStorage() { return storage; }
export function hydrateDevicePreferences() {
  hydration ||= Promise.all(keys.map(async key => {
    const value = await storageService.implementation?.getItem(key);
    if (value != null && !cache.has(key)) cache.set(key, value);
  })).then(() => {});
  return hydration;
}
