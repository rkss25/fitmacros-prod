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
  },
  plugins: [
    [
      'expo-router',
      {
        // Phase 1B.1 must preserve the live Vite application's existing src/app ownership.
        // Phase 1B.2 is responsible for establishing the final Expo Router route tree.
        root: './src/expo-foundation',
      },
    ],
    'expo-dev-client',
  ],
};

export default config;
