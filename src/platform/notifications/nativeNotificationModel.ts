export type NativeNotificationPreferences = Readonly<{
  dailyReminder: boolean;
  dailyReminderMinuteOfDay: number;
  accountAlerts: boolean;
}>;

export const DEFAULT_NATIVE_NOTIFICATION_PREFERENCES: NativeNotificationPreferences = Object.freeze({
  dailyReminder: false,
  dailyReminderMinuteOfDay: 19 * 60,
  accountAlerts: false,
});

export function normalizeNativeNotificationPreferences(value: Partial<NativeNotificationPreferences> | null | undefined): NativeNotificationPreferences {
  const minute = Math.max(0, Math.min(1439, Math.round(Number(value?.dailyReminderMinuteOfDay ?? DEFAULT_NATIVE_NOTIFICATION_PREFERENCES.dailyReminderMinuteOfDay))));
  return Object.freeze({
    dailyReminder: Boolean(value?.dailyReminder),
    dailyReminderMinuteOfDay: minute,
    accountAlerts: Boolean(value?.accountAlerts),
  });
}

export function shouldRequestNativeNotificationPermission(preferences: NativeNotificationPreferences): boolean {
  return Boolean(preferences.dailyReminder || preferences.accountAlerts);
}
