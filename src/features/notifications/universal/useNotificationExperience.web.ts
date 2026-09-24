import { useState } from 'react';
import { DEFAULT_NATIVE_NOTIFICATION_PREFERENCES } from '@/platform/notifications/nativeNotificationModel';
export default function useNotificationExperience() {
  const [preferences, setPreferences] = useState(DEFAULT_NATIVE_NOTIFICATION_PREFERENCES);
  return { preferences, setPreferences, permission: 'unsupported', loading: false, saving: false, feedback: '', error: '', reminderDate: new Date(2000, 0, 1, 20), save: async () => {}, supported: false, openSettings: () => {} };
}
