import { defineConfig } from 'vitest/config';
import base from '../vitest.config.js';

export default defineConfig({
  ...base,
  esbuild: { jsx: 'automatic' },
  resolve: { alias: [{ find: /^react-native$/, replacement: 'react-native-web' }, ...base.resolve.alias] },
  test: { ...base.test, include: ['src/features/dashboard/universal/**/*.spec.tsx'] },
});
