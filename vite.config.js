import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function getManualChunkName(id) {
  if (!id.includes('node_modules')) {
    return undefined;
  }

  if (
    id.includes('/node_modules/react/') ||
    id.includes('/node_modules/react-dom/') ||
    id.includes('/node_modules/scheduler/')
  ) {
    return 'react-vendor';
  }

  if (
    id.includes('/node_modules/firebase/') ||
    id.includes('/node_modules/@firebase/') ||
    id.includes('/node_modules/@grpc/') ||
    id.includes('/node_modules/idb/')
  ) {
    return 'firebase-vendor';
  }

  if (id.includes('/node_modules/lucide-react/')) {
    return 'icons-vendor';
  }

  if (
    id.includes('/node_modules/recharts/') ||
    id.includes('/node_modules/victory-vendor/') ||
    id.includes('/node_modules/d3-') ||
    id.includes('/node_modules/internmap/') ||
    id.includes('/node_modules/react-smooth/') ||
    id.includes('/node_modules/reduce-css-calc/')
  ) {
    return 'charts-vendor';
  }

  if (id.includes('/node_modules/zustand/')) {
    return 'state-vendor';
  }

  return 'vendor';
}

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: '@',
        replacement: fileURLToPath(new URL('./src', import.meta.url)),
      },
      {
        find: /^recharts$/,
        replacement: fileURLToPath(new URL('./src/lib/charts/rechartsAdapter.jsx', import.meta.url)),
      },
    ],
  },
  build: {
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          return getManualChunkName(id);
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './vitest.setup.js',
    css: true,
    include: ['src/**/*.test.{js,jsx,ts,tsx}', 'tests/**/*.test.{js,jsx,ts,tsx}'],
    coverage: {
      reporter: ['text', 'html'],
    },
  },
});
