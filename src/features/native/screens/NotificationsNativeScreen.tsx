import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { Button, Card, DateTimeField, FormScrollView, Text } from '@/components/primitives';
import { spacingTokens } from '@/design/tokens';
import { NativeScreenHeader } from '@/features/native/components/NativeScreenComponents';
import { getNativeNotificationPreferences, registerCurrentNativePushToken, saveNativeNotificationPreferences, unregisterCurrentNativePushToken } from '@/lib/firebase/notificationsRepo.native';
import notificationsService from '@/platform/notifications/notificationsService.native';
import { DEFAULT_NATIVE_NOTIFICATION_PREFERENCES, normalizeNativeNotificationPreferences, shouldRequestNativeNotificationPermission } from '@/platform/notifications/nativeNotificationModel';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';

export default function NotificationsNativeScreen() {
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

  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <NativeScreenHeader title="Notifications" subtitle="Choose the reminders and account alerts that are useful to you." />
      <Card style={styles.stack}>
        <View style={styles.row}>
          <View style={styles.copy}><Text variant="sectionTitle">Daily logging reminder</Text><Text tone="secondary">A local reminder scheduled on this device. Disabled by default.</Text></View>
          <Switch accessibilityLabel="Daily logging reminder" value={preferences.dailyReminder} onValueChange={(value) => setPreferences((current) => ({ ...current, dailyReminder: value }))} />
        </View>
        {preferences.dailyReminder ? <DateTimeField label="Reminder time" mode="time" value={reminderDate} onValueChange={(value) => setPreferences((current) => ({ ...current, dailyReminderMinuteOfDay: value.getHours() * 60 + value.getMinutes() }))} /> : null}
      </Card>
      <Card style={styles.stack}>
        <View style={styles.row}>
          <View style={styles.copy}><Text variant="sectionTitle">Account alerts</Text><Text tone="secondary">Transactional alerts such as account-deletion grace-period changes. Disabled by default.</Text></View>
          <Switch accessibilityLabel="Account alerts" value={preferences.accountAlerts} onValueChange={(value) => setPreferences((current) => ({ ...current, accountAlerts: value }))} />
        </View>
      </Card>
      <Card variant="subtle" style={styles.stack}>
        <Text variant="sectionTitle">Permission</Text>
        <Text tone="secondary">Status: {permission}</Text>
        {permission === 'denied' ? <Button variant="secondary" onPress={() => void notificationsService.implementation?.openSettings()}>Open device settings</Button> : null}
      </Card>
      {loading ? <Text tone="secondary">Loading notification preferences…</Text> : null}
      {error ? <Text tone="danger" accessibilityRole="alert">{error}</Text> : null}
      {feedback ? <Text tone="success" accessibilityRole="alert">{feedback}</Text> : null}
      <Button fullWidth disabled={loading || saving} onPress={() => void save()}>{saving ? 'Saving…' : 'Save notification preferences'}</Button>
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacingTokens.lg, padding: spacingTokens.page, paddingBottom: spacingTokens.xxl * 2 },
  stack: { gap: spacingTokens.md },
  row: { alignItems: 'center', flexDirection: 'row', gap: spacingTokens.md, justifyContent: 'space-between' },
  copy: { flex: 1, gap: spacingTokens.xs },
});
