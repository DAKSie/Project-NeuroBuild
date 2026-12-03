import { existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

const AUDIO = fileURLToPath(new URL('./public/audio', import.meta.url));
const audioFiles = existsSync(AUDIO)
  ? (readdirSync(AUDIO, { recursive: true }) as string[])
      .map((f) => f.replaceAll('\\', '/'))
      .filter((f) => /\.(mp3|wav)$/.test(f))
  : [];
const audioMB = audioFiles.reduce((sum, f) => sum + statSync(`${AUDIO}/${f}`).size, 0) / 1e6;
if (audioMB > 25) {
  console.warn(
    `WARNING: public/audio is ${audioMB.toFixed(1)} MB, over 25 MB. All of it is precached.`,
  );
}

export default defineConfig({
  define: { __AUDIO_FILES__: JSON.stringify(audioFiles) },
  // Relative base so the build works from any folder on any static host.
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo.svg', 'icons/*.png'],
      manifest: {
        name: 'GabAi',
        short_name: 'GabAi',
        description: 'Learn, play, grow.',
        lang: 'en',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        scope: './',
        theme_color: '#FAF6EE',
        background_color: '#FAF6EE',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,wasm,riv,lottie,mp3,wav}'],
        // The animation runtimes are a few megabytes each.
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.iconify\.design\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'iconify',
              expiration: { maxEntries: 500, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  test: { environment: 'jsdom', setupFiles: ['./src/test/setup.tsx'] },
});
