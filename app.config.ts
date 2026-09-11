import type { ExpoConfig } from 'expo/config';

const APP_VERSION = '1.0.0';
const INITIAL_IOS_BUILD_NUMBER = '1';
const INITIAL_ANDROID_VERSION_CODE = 1;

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
    ...(nativeFirebaseConfig ? { googleServicesFile: nativeFirebaseConfig.ios } : {}),
  },
  android: {
    package: variant.applicationId,
    versionCode: INITIAL_ANDROID_VERSION_CODE,
    ...(nativeFirebaseConfig ? { googleServicesFile: nativeFirebaseConfig.android } : {}),
  },
  web: {
    bundler: 'metro',
    output: 'static',
  },
  plugins: ['expo-router', 'expo-dev-client'],
  extra: {
    appVariant,
    updateChannel: variant.updateChannel,
  },
};

export default config;
