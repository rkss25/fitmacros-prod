import { defineConfig } from 'vitest/config';
import base from '../vitest.config.js';

export default defineConfig({
  ...base,
  esbuild: { jsx: 'automatic' },
  resolve: { extensions: ['.web.tsx', '.web.ts', '.web.jsx', '.web.js', '.mjs', '.js', '.ts', '.tsx', '.jsx', '.json'], alias: [{ find: /^react-native$/, replacement: 'react-native-web' }, ...base.resolve.alias] },
  test: { ...base.test, include: ['src/features/**/universal/**/*.spec.{tsx,jsx,js}', 'src/platform/storage/**/*.spec.ts'] },
});
