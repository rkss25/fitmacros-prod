import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { Linking, Platform } from 'react-native';

import storageService from '@/platform/storage/storageService.native';
import { createPlatformServiceAdapter, createPlatformServiceStatus } from '../serviceAdapter';
import type { NotificationsService, NotificationsServiceImplementation } from './notificationsService.contract';
import type { NativeNotificationPreferences } from './nativeNotificationModel';

const DAILY_REMINDER_STORAGE_KEY = 'fitmacros.notifications.dailyReminderId';
const DEFAULT_CHANNEL_ID = 'fitmacros';

function mapPermission(status?: string): 'granted' | 'denied' | 'undetermined' | 'unsupported' {
  if (status === 'granted') return 'granted';
  if (status === 'denied') return 'denied';
  if (status === 'undetermined') return 'undetermined';
  return 'unsupported';
}

async function configureAndroidChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(DEFAULT_CHANNEL_ID, {
    name: 'fitmacros',
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 180],
  });
}

async function getPermissionStatus() {
  try { return mapPermission((await Notifications.getPermissionsAsync()).status); } catch { return 'unsupported' as const; }
}

async function requestPermission() {
  await configureAndroidChannels();
  try { return mapPermission((await Notifications.requestPermissionsAsync()).status); } catch { return 'unsupported' as const; }
}

async function cancelDailyReminder(): Promise<void> {
  const id = await storageService.implementation?.getItem(DAILY_REMINDER_STORAGE_KEY);
  if (id) await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
  await storageService.implementation?.removeItem(DAILY_REMINDER_STORAGE_KEY);
}

async function scheduleDailyReminder(preferences: NativeNotificationPreferences): Promise<string | null> {
  await cancelDailyReminder();
  if (!preferences.dailyReminder) return null;
  await configureAndroidChannels();
  const hour = Math.floor(preferences.dailyReminderMinuteOfDay / 60);
  const minute = preferences.dailyReminderMinuteOfDay % 60;
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Log your day in fitmacros',
      body: 'A quick update keeps your nutrition trends accurate.',
      data: { route: '/today', purpose: 'daily_reminder' },
      sound: 'default',
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: Platform.OS === 'android' ? DEFAULT_CHANNEL_ID : undefined },
  });
  await storageService.implementation?.setItem(DAILY_REMINDER_STORAGE_KEY, id);
  return id;
}

async function getPushRegistration() {
  const projectId = String(Constants.expoConfig?.extra?.easProjectId || '').trim();
  if (!projectId) return null;
  const expoPushToken = String((await Notifications.getExpoPushTokenAsync({ projectId })).data || '').trim();
  const nativeToken = await Notifications.getDevicePushTokenAsync().catch(() => null);
  const nativeDeviceToken = String(nativeToken?.data || '').trim();
  if (!expoPushToken) return null;
  return Object.freeze({ expoPushToken, nativeDeviceToken, platform: Platform.OS });
}

function initializeRuntime() {
  void configureAndroidChannels();
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    const route = String(response.notification.request.content.data?.route || '').trim();
    if (route.startsWith('/')) router.push(route as never);
  });
  return () => subscription.remove();
}

const implementation: NotificationsServiceImplementation = Object.freeze({
  getPermissionStatus,
  requestPermission,
  initializeRuntime,
  scheduleDailyReminder,
  cancelDailyReminder,
  getPushRegistration,
  openSettings: () => Linking.openSettings(),
});

const notificationsService: NotificationsService = createPlatformServiceAdapter({
  status: createPlatformServiceStatus({ service: 'notifications', provider: 'expo-notifications', mode: 'active', available: true }),
  implementation,
});

export default notificationsService;
