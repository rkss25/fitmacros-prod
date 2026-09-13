import { describe, expect, it } from 'vitest';
import { normalizeNativeNotificationPreferences, shouldRequestNativeNotificationPermission } from './nativeNotificationModel';

describe('nativeNotificationModel', () => {
  it('normalizes the reminder minute and purpose flags', () => {
    expect(normalizeNativeNotificationPreferences({ dailyReminder: true, dailyReminderMinuteOfDay: 2000, accountAlerts: false })).toEqual({ dailyReminder: true, dailyReminderMinuteOfDay: 1439, accountAlerts: false });
  });
  it('requests permission only when a purpose is enabled', () => {
    expect(shouldRequestNativeNotificationPermission(normalizeNativeNotificationPreferences({}))).toBe(false);
    expect(shouldRequestNativeNotificationPermission(normalizeNativeNotificationPreferences({ accountAlerts: true }))).toBe(true);
  });
});
