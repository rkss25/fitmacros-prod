import { useEffect, useMemo, useState } from 'react';

import { getNativeNotificationPreferences, registerCurrentNativePushToken, saveNativeNotificationPreferences, unregisterCurrentNativePushToken } from '@/lib/firebase/notificationsRepo.native';
import notificationsService from '@/platform/notifications/notificationsService.native';
import { DEFAULT_NATIVE_NOTIFICATION_PREFERENCES, normalizeNativeNotificationPreferences, shouldRequestNativeNotificationPermission } from '@/platform/notifications/nativeNotificationModel';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';

export default function useNotificationExperience() {
  const [preferences, setPreferences] = useState(DEFAULT_NATIVE_NOTIFICATION_PREFERENCES);
  const [permission, setPermission] = useState<'granted' | 'denied' | 'undetermined' | 'unsupported'>('undetermined');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    void Promise.all([
      getNativeNotificationPreferences().catch(() => DEFAULT_NATIVE_NOTIFICATION_PREFERENCES),
      notificationsService.implementation?.getPermissionStatus() || Promise.resolve('unsupported' as const),
    ]).then(([nextPreferences, nextPermission]) => {
      if (!active) return;
      setPreferences(normalizeNativeNotificationPreferences(nextPreferences));
      setPermission(nextPermission);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const reminderDate = useMemo(() => {
    const minutes = preferences.dailyReminderMinuteOfDay;
    return new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60);
  }, [preferences.dailyReminderMinuteOfDay]);

  async function save() {
    if (saving || loading) return;
    setSaving(true); setError(''); setFeedback('');
    try {
      let currentPermission = permission;
      if (shouldRequestNativeNotificationPermission(preferences) && currentPermission !== 'granted') {
        currentPermission = await notificationsService.implementation?.requestPermission() || 'unsupported';
        setPermission(currentPermission);
      }
      if (shouldRequestNativeNotificationPermission(preferences) && currentPermission !== 'granted') {
        setError('Notification permission is required for the reminders or alerts you selected.');
        return;
      }

      const saved = await saveNativeNotificationPreferences(preferences);
      setPreferences(saved);
      if (saved.dailyReminder) await notificationsService.implementation?.scheduleDailyReminder(saved);
      else await notificationsService.implementation?.cancelDailyReminder();
      if (saved.accountAlerts) await registerCurrentNativePushToken();
      else await unregisterCurrentNativePushToken();
      void triggerNativeHaptic('success');
      setFeedback('Notification preferences saved.');
    } catch (saveError) {
      setError(String((saveError as Error)?.message || 'Unable to save notification preferences right now.'));
    } finally {
      setSaving(false);
    }
  }

  return { preferences, setPreferences, permission, loading, saving, feedback, error, reminderDate, save, supported: true, openSettings: () => notificationsService.implementation?.openSettings() };
}
