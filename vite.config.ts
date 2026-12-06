
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),

      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'auto',

        manifest: {
          name: 'PrayogShala',
          short_name: 'PrayogShala',
          description: 'Interactive virtual science laboratory for students.',
          theme_color: '#123B5D',
          background_color: '#FFFFFF',
          display: 'standalone',
          orientation: 'portrait-primary',
          start_url: '/',
          scope: '/',
        },

        workbox: {
          globPatterns: [
            '**/*.{js,css,html,ico,png,svg,webp,woff2}',
          ],
        },
      }),
    ],

    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },

    server: {
      // Allow the public ngrok hostname
      host: '0.0.0.0',
      allowedHosts: [
        'unvaried-outwit-hyperlink.ngrok-free.dev',
      ],

      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',

      // Disable file watching when DISABLE_HMR is true.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
