/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type ProxyOptions } from 'vite';

/** Origine d'une URL http(s), ou undefined si la valeur n'en est pas une. */
function originOf(value: string | undefined) {
  try {
    return value ? new URL(value).origin : undefined;
  } catch {
    return undefined;
  }
}

export default defineConfig(({ mode }) => {
  // Variables sans préfixe VITE_ : lues par Vite uniquement, jamais exposées au navigateur.
  const serverEnv = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  const proxyTarget = serverEnv.KAYCONNECT_API_PROXY_TARGET;
  // Liens publics des cartes (QR Code, NFC, partage) : /p/{publicId} et /c/{alias} sont servis par le
  // backend, qui redirige vers /cards/{publicId}. Quand leur base est l'adresse du frontend
  // (KAYCONNECT_PUBLIC_BASE_URL), le serveur de développement les lui transmet.
  const backendOrigin = proxyTarget ?? originOf(serverEnv.VITE_API_BASE_URL);
  const withoutOrigin: ProxyOptions = {
    changeOrigin: true,
    // Sans cela, le CORS du backend refuse toute origine non déclarée (403).
    configure: (proxy) => proxy.on('proxyReq', (request) => request.removeHeader('origin')),
  };

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      // Port attendu par la configuration CORS du backend (kayconnect.frontend.base-url).
      port: 3000,
      strictPort: true,
      proxy: {
        // Proxy facultatif : les appels /api passent par Vite (pas de CORS), avec VITE_API_BASE_URL
        // pointant sur l'origine du frontend (ex. http://localhost:3000/api/v1).
        ...(proxyTarget ? { '/api': { target: proxyTarget, ...withoutOrigin } } : {}),
        ...(backendOrigin ? { '^/[pc]/': { target: backendOrigin, ...withoutOrigin } } : {}),
      },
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
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/main.tsx', 'src/vite-env.d.ts'],
        reporter: ['text-summary', 'html'],
      },
      // Valeurs d'environnement déterministes pour les tests.
      env: {
        VITE_API_BASE_URL: 'http://localhost:8080/api/v1',
        VITE_PUBLIC_APP_URL: 'http://localhost:3000',
        VITE_DATA_SOURCE: 'mock',
      },
    },
  };
});
