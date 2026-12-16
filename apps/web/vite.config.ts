import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['ikon.svg'],
      manifest: {
        name: 'Pilahero',
        short_name: 'Pilahero',
        description: 'Game edukasi pilah sampah dan 3R untuk siswa SD dan SMP.',
        lang: 'id',
        start_url: '/',
        display: 'standalone',
        background_color: '#fffdf6',
        theme_color: '#ffd23f',
        icons: [
          { src: 'ikon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'ikon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Semua aset aplikasi disimpan di perangkat agar game tetap jalan tanpa sinyal.
        globPatterns: ['**/*.{js,css,html,svg}'],
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/api/v1/konten'),
            handler: 'NetworkFirst',
            options: { cacheName: 'pilahero-konten', networkTimeoutSeconds: 4 },
          },
        ],
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:3001' },
  },
  preview: {
    port: 4173,
    proxy: { '/api': 'http://localhost:3001' },
  },
  build: {
    target: 'es2020',
  },
});
