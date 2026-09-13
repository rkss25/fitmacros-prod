const DEFAULT_REMINDER_MINUTE_OF_DAY = 19 * 60;

function clampMinuteOfDay(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return DEFAULT_REMINDER_MINUTE_OF_DAY;
  return Math.max(0, Math.min(1439, Math.round(numeric)));
}

function normalizeNativeNotificationPreferences(value = {}) {
  return {
    dailyReminder: Boolean(value.dailyReminder),
    dailyReminderMinuteOfDay: clampMinuteOfDay(value.dailyReminderMinuteOfDay),
    accountAlerts: Boolean(value.accountAlerts),
  };
}

function isValidExpoPushToken(value) {
  const token = String(value || '').trim();
  return /^Expo(nent)?PushToken\[[A-Za-z0-9_-]+\]$/.test(token);
}

function buildExpoPushMessage({ expoPushToken, title, body, route = '/today', purpose = 'account_alert' } = {}) {
  if (!isValidExpoPushToken(expoPushToken)) return null;
  return {
    to: String(expoPushToken).trim(),
    sound: 'default',
    title: String(title || 'fitmacros').slice(0, 120),
    body: String(body || '').slice(0, 240),
    data: { route: String(route || '/today'), purpose: String(purpose || 'account_alert') },
  };
}

function isDeviceNotRegisteredResult(ticket = {}) {
  return String(ticket?.details?.error || '').trim() === 'DeviceNotRegistered';
}

module.exports = {
  DEFAULT_REMINDER_MINUTE_OF_DAY,
  normalizeNativeNotificationPreferences,
  isValidExpoPushToken,
  buildExpoPushMessage,
  isDeviceNotRegisteredResult,
};
