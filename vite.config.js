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

  if (id.includes('/node_modules/firebase/')) {
    return 'firebase-vendor';
  }

  if (id.includes('/node_modules/lucide-react/')) {
    return 'icons-vendor';
  }

  return 'vendor';
}

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 750,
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
    environmentMatchGlobs: [['tests/firestore/**/*.test.js', 'node']],
    setupFiles: './vitest.setup.js',
    css: true,
    include: ['src/**/*.test.{js,jsx}', 'tests/**/*.test.{js,jsx}'],
    coverage: {
      reporter: ['text', 'html'],
    },
  },
});

// FILE: /vite.config.js
