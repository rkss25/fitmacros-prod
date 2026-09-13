const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeNativeNotificationPreferences, isValidExpoPushToken, buildExpoPushMessage, isDeviceNotRegisteredResult } = require('./nativeNotificationHelpers');

test('normalizes notification preferences', () => {
  assert.deepEqual(normalizeNativeNotificationPreferences({ dailyReminder: 1, dailyReminderMinuteOfDay: 2000 }), { dailyReminder: true, dailyReminderMinuteOfDay: 1439, accountAlerts: false });
});
test('validates Expo push token shape', () => {
  assert.equal(isValidExpoPushToken('ExponentPushToken[abc_123]'), true);
  assert.equal(isValidExpoPushToken('bad-token'), false);
});
test('builds a bounded transactional message', () => {
  const message = buildExpoPushMessage({ expoPushToken: 'ExponentPushToken[abc_123]', title: 'Account', body: 'Updated', route: '/profile' });
  assert.equal(message.to, 'ExponentPushToken[abc_123]');
  assert.equal(message.data.route, '/profile');
});
test('recognizes DeviceNotRegistered ticket errors', () => {
  assert.equal(isDeviceNotRegisteredResult({ details: { error: 'DeviceNotRegistered' } }), true);
});
