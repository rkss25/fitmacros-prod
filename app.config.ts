import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'fitmacros',
  slug: 'fitmacros',
  version: '0.0.0',
  ios: {
    bundleIdentifier: 'app.fitmacros.app',
  },
  android: {
    package: 'app.fitmacros.app',
  },
  web: {
    bundler: 'metro',
    output: 'static',
  },
  plugins: ['expo-router', 'expo-dev-client'],
};

export default config;
