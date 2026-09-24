import { Platform, ScrollView, Switch, Text, View } from 'react-native';
import { DateTimeField } from '@/components/primitives';
import { Action, Copy, Panel, experienceStyles as styles } from '@/features/protected/universal/ExperiencePrimitives';
import { useAuthenticatedPalette } from '@/features/protected/design/AuthenticatedPalette';
import useNotificationExperience from './useNotificationExperience';
export default function NotificationsScreen() {
  const c = useNotificationExperience();
  const p = useAuthenticatedPalette();
  const disabled = c.loading || c.saving || !c.supported;
  return <ScrollView scrollEnabled={Platform.OS !== 'web'} contentContainerStyle={styles.page}>
    <Copy large>A gentle nudge.</Copy><Copy muted>Choose how fitmacros keeps in touch.</Copy>
    {!c.supported ? <Panel><Copy muted>Reminders and account alerts are available in the iOS and Android apps. This browser does not receive notifications.</Copy></Panel> : null}
    <Panel><View style={styles.row}><View style={{ flex: 1 }}><Copy>Daily logging reminder</Copy><Copy muted>A reminder on this device to check in with your day.</Copy></View><Switch accessibilityLabel="Daily logging reminder" disabled={disabled} value={c.preferences.dailyReminder} onValueChange={dailyReminder => c.setPreferences(current => ({ ...current, dailyReminder }))} /></View>
    {c.preferences.dailyReminder ? <DateTimeField label="Reminder time" mode="time" value={c.reminderDate} disabled={disabled} onValueChange={date => c.setPreferences(current => ({ ...current, dailyReminderMinuteOfDay: date.getHours() * 60 + date.getMinutes() }))} /> : null}</Panel>
    <Panel><View style={styles.row}><View style={{ flex: 1 }}><Copy>Account alerts</Copy><Copy muted>Important account updates, including deletion grace-period changes.</Copy></View><Switch accessibilityLabel="Account alerts" disabled={disabled} value={c.preferences.accountAlerts} onValueChange={accountAlerts => c.setPreferences(current => ({ ...current, accountAlerts }))} /></View></Panel>
    {c.permission === 'denied' ? <Panel><Copy>Notifications are disabled in your device settings.</Copy><Action label="Open device settings" onPress={c.openSettings} /></Panel> : null}
    {c.loading ? <Copy muted>Loading preferences…</Copy> : null}
    {c.error ? <Text accessibilityRole="alert" style={{ color: p.danger }}>{c.error}</Text> : null}{c.feedback ? <Copy>{c.feedback}</Copy> : null}
    <Action primary label={c.saving ? 'Saving…' : 'Save preferences'} disabled={disabled} onPress={c.save} />
  </ScrollView>;
}
