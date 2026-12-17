/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // Port attendu par la configuration CORS du backend (kayconect.frontend.base-url).
    port: 3000,
    strictPort: true,
  },
  preview: {
    port: 3000,
    strictPort: true,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // Les tests de parcours (saisie, navigation, plusieurs écrans) dépassent parfois 5 s en parallèle.
    testTimeout: 15_000,
    css: true,
    // Valeurs d'environnement déterministes pour les tests.
    env: {
      VITE_API_BASE_URL: 'http://localhost:8080/api/v1',
      VITE_PUBLIC_APP_URL: 'http://localhost:3000',
      VITE_DATA_SOURCE: 'mock',
    },
  },
});
