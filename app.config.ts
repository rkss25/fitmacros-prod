import type { ExpoConfig } from 'expo/config';

const APP_VARIANTS = {
  development: {
    name: 'fitmacros dev',
    applicationId: 'app.fitmacros.app.dev',
    scheme: 'fitmacros-dev',
  },
  preview: {
    name: 'fitmacros preview',
    applicationId: 'app.fitmacros.app.preview',
    scheme: 'fitmacros-preview',
  },
  production: {
    name: 'fitmacros',
    applicationId: 'app.fitmacros.app',
    scheme: 'fitmacros',
  },
} as const;

type AppVariant = keyof typeof APP_VARIANTS;

const requestedVariant = process.env.FITMACROS_APP_VARIANT ?? 'production';
if (!(requestedVariant in APP_VARIANTS)) {
  throw new Error(`Unsupported FITMACROS_APP_VARIANT: ${requestedVariant}`);
}

const appVariant = requestedVariant as AppVariant;
const variant = APP_VARIANTS[appVariant];

const config: ExpoConfig = {
  name: variant.name,
  slug: 'fitmacros',
  version: '0.0.0',
  scheme: variant.scheme,
  ios: {
    bundleIdentifier: variant.applicationId,
  },
  android: {
    package: variant.applicationId,
  },
  web: {
    bundler: 'metro',
    output: 'static',
  },
  plugins: ['expo-router', 'expo-dev-client'],
  extra: {
    appVariant,
  },
};

export default config;
