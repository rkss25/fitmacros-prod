import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import type { ExpoConfig } from 'expo/config';

const APP_VERSION = '1.0.0';
const INITIAL_IOS_BUILD_NUMBER = '1';
const INITIAL_ANDROID_VERSION_CODE = 1;
const FIREBASE_PROJECT_ID = 'fitmacros-219b1';
const FIREBASE_FUNCTIONS_REGION = 'us-central1';
const GOOGLE_WEB_CLIENT_ID = '971086297704-gjt2a5ghndj5eu6adfushn2vrsbtlhhe.apps.googleusercontent.com';
const CANONICAL_LINK_HOST = 'fitmacros.app';
const EAS_PROJECT_ID = String(process.env.EXPO_PUBLIC_EAS_PROJECT_ID || '').trim();
const FIREBASE_AUTH_LINK_HOST = `${FIREBASE_PROJECT_ID}.firebaseapp.com`;
const ADMOB_TEST_ANDROID_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
const ADMOB_TEST_IOS_APP_ID = 'ca-app-pub-3940256099942544~1458002511';
const admobAndroidAppId = String(process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID || ADMOB_TEST_ANDROID_APP_ID).trim();
const admobIosAppId = String(process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID || ADMOB_TEST_IOS_APP_ID).trim();

const APP_VARIANTS = {
  development: {
    name: 'fitmacros dev',
    applicationId: 'app.fitmacros.app.dev',
    scheme: 'fitmacros-dev',
    updateChannel: 'development',
  },
  preview: {
    name: 'fitmacros preview',
    applicationId: 'app.fitmacros.app.preview',
    scheme: 'fitmacros-preview',
    updateChannel: 'preview',
  },
  production: {
    name: 'fitmacros',
    applicationId: 'app.fitmacros.app',
    scheme: 'fitmacros',
    updateChannel: 'production',
  },
} as const;

type AppVariant = keyof typeof APP_VARIANTS;

const requestedVariant = process.env.FITMACROS_APP_VARIANT ?? 'production';
if (!(requestedVariant in APP_VARIANTS)) {
  throw new Error(`Unsupported FITMACROS_APP_VARIANT: ${requestedVariant}`);
}

const appVariant = requestedVariant as AppVariant;
const variant = APP_VARIANTS[appVariant];

const NATIVE_FIREBASE_CONFIG_BY_VARIANT: Partial<
  Record<AppVariant, { ios: string; android: string }>
> = {
  development: {
    ios: './config/firebase/development/GoogleService-Info.plist',
    android: './config/firebase/development/google-services.json',
  },
};

const nativeFirebaseConfig = NATIVE_FIREBASE_CONFIG_BY_VARIANT[appVariant];

function hasAndroidGoogleOAuthClient(): boolean {
  if (!nativeFirebaseConfig) return false;

  try {
    const configPath = resolve(process.cwd(), nativeFirebaseConfig.android);
    const config = JSON.parse(readFileSync(configPath, 'utf8')) as {
      client?: Array<{
        client_info?: { android_client_info?: { package_name?: string } };
        oauth_client?: Array<{
          client_type?: number;
          android_info?: { package_name?: string; certificate_hash?: string };
        }>;
      }>;
    };

    const matchingClient = (config.client || []).find(
      (client) => client.client_info?.android_client_info?.package_name === variant.applicationId,
    );

    return Boolean(
      matchingClient?.oauth_client?.some(
        (client) => client.client_type === 1
          && client.android_info?.package_name === variant.applicationId
          && String(client.android_info?.certificate_hash || '').trim(),
      ),
    );
  } catch {
    return false;
  }
}

const androidGoogleOAuthReady = hasAndroidGoogleOAuthClient();
const nativeAuthPlugins: ExpoConfig['plugins'] = nativeFirebaseConfig
  ? [
      ['@react-native-firebase/app', { ios: { disableSPM: true } }],
      '@react-native-firebase/auth',
      '@react-native-google-signin/google-signin',
      'expo-apple-authentication',
      [
        'expo-build-properties',
        {
          ios: {
            useFrameworks: 'static',
          },
        },
      ],
    ]
  : [];

const appLinkIntentFilter = {
  action: 'VIEW',
  autoVerify: true,
  category: ['BROWSABLE', 'DEFAULT'],
  data: [
    { scheme: 'https', host: CANONICAL_LINK_HOST, pathPrefix: '/' },
    { scheme: 'https', host: FIREBASE_AUTH_LINK_HOST, pathPrefix: '/' },
  ],
};

const config: ExpoConfig = {
  name: variant.name,
  slug: 'fitmacros',
  version: APP_VERSION,
  runtimeVersion: {
    policy: 'appVersion',
  },
  scheme: variant.scheme,
  ios: {
    bundleIdentifier: variant.applicationId,
    buildNumber: INITIAL_IOS_BUILD_NUMBER,
    associatedDomains: [
      `applinks:${CANONICAL_LINK_HOST}`,
      `applinks:${FIREBASE_AUTH_LINK_HOST}`,
    ],
    usesAppleSignIn: Boolean(nativeFirebaseConfig),
    ...(nativeFirebaseConfig ? { googleServicesFile: nativeFirebaseConfig.ios } : {}),
  },
  android: {
    package: variant.applicationId,
    versionCode: INITIAL_ANDROID_VERSION_CODE,
    intentFilters: [appLinkIntentFilter],
    ...(nativeFirebaseConfig ? { googleServicesFile: nativeFirebaseConfig.android } : {}),
  },
  web: {
    bundler: 'metro',
    output: 'static',
  },
  plugins: [
    'expo-router',
    'expo-dev-client',
    './plugins/withRevenueCatAndroidLaunchMode.cjs',
    [
      'react-native-google-mobile-ads',
      {
        androidAppId: admobAndroidAppId,
        iosAppId: admobIosAppId,
        delayAppMeasurementInit: true,
        optimizeInitialization: true,
        optimizeAdLoading: true,
        userTrackingUsageDescription: 'Allow fitmacros to use device information to provide and measure personalized ads.',
      },
    ],
    [
      'expo-tracking-transparency',
      {
        userTrackingPermission: 'Allow fitmacros to use device information to provide and measure personalized ads.',
      },
    ],
    [
      'expo-notifications',
      {
        defaultChannel: 'fitmacros',
        enableBackgroundRemoteNotifications: false,
      },
    ],
    [
      'expo-audio',
      {
        microphonePermission: 'Allow fitmacros to use your microphone for voice food logging.',
        enableBackgroundPlayback: false,
        enableBackgroundRecording: false,
      },
    ],
    [
      'expo-camera',
      {
        cameraPermission: 'Allow fitmacros to use your camera for barcode and meal scanning.',
        microphonePermission: false,
        recordAudioAndroid: false,
        barcodeScannerEnabled: true,
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission: 'Allow fitmacros to access your photos so you can choose a profile photo.',
        cameraPermission: 'Allow fitmacros to use your camera so you can take a profile photo.',
        microphonePermission: false,
      },
    ],
    ...nativeAuthPlugins,
  ],
  extra: {
    appVariant,
    updateChannel: variant.updateChannel,
    easProjectId: EAS_PROJECT_ID,
    nativeFirebaseConfigured: Boolean(nativeFirebaseConfig),
    androidGoogleOAuthReady,
    googleWebClientId: GOOGLE_WEB_CLIENT_ID,
    firebaseProjectId: FIREBASE_PROJECT_ID,
    firebaseFunctionsRegion: FIREBASE_FUNCTIONS_REGION,
    canonicalLinkHost: CANONICAL_LINK_HOST,
    firebaseAuthLinkHost: FIREBASE_AUTH_LINK_HOST,
  },
};

export default config;
