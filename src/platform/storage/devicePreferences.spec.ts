import { describe, expect, it, vi } from 'vitest';
import { consumeTemplateManagementUsage, getTemplateManagementUsageState } from '@/domain/templateUsageLimits';
const disk = vi.hoisted(() => new Map([['theme', 'light'], ['fitmacros.templateManagementUsage', JSON.stringify({ weekKey: '2026-W39', count: 8 })]]));
vi.mock('./storageService.native', () => ({ default: { implementation: { getItem: async (key: string) => disk.get(key) || null, setItem: async (key: string, value: string) => { disk.set(key, value); }, removeItem: async (key: string) => { disk.delete(key); } } } }));
import { getDevicePreferenceStorage, hydrateDevicePreferences } from './devicePreferences.native';
describe('native device preference and quota persistence', () => {
  it('hydrates preferences and retains the canonical weekly edit limit across reads', async () => {
    await hydrateDevicePreferences();
    const storage = getDevicePreferenceStorage();
    expect(storage.getItem('theme')).toBe('light');
    const date = new Date('2026-09-24T12:00:00Z');
    expect(getTemplateManagementUsageState(date, 10, storage).remaining).toBe(2);
    expect(consumeTemplateManagementUsage(date, 10, storage).remaining).toBe(1);
    expect(consumeTemplateManagementUsage(date, 10, storage).hasCapacity).toBe(false);
    expect(getTemplateManagementUsageState(date, 10, storage).count).toBe(10);
    await vi.waitFor(() => expect(JSON.parse(disk.get('fitmacros.templateManagementUsage') || '{}').count).toBe(10));
    expect(getTemplateManagementUsageState(new Date('2026-10-01T12:00:00Z'), 10, storage).remaining).toBe(10);
  });
});
