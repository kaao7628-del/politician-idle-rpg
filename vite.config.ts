import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: true,
    port: 5199,
    strictPort: true,
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (normalized.includes('/node_modules/phaser/')) {
            return 'phaser';
          }
          if (normalized.includes('/node_modules/@supabase/')) {
            return 'supabase';
          }
          if (
            normalized.includes('/node_modules/react/') ||
            normalized.includes('/node_modules/react-dom/') ||
            normalized.includes('/node_modules/scheduler/') ||
            normalized.includes('commonjsHelpers')
          ) {
            return 'react';
          }
          if (normalized.includes('/src/data/characters')) {
            return 'hero-roster';
          }
          return undefined;
        },
      },
    },
  },
});
