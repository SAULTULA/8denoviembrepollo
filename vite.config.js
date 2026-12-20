import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: { enabled: true },
      includeAssets: ['logo.png', 'ksm.png'],
      manifest: {
        name: '8 de Noviembre',
        short_name: '8 de Noviembre',
        description: 'Ventas, stock y ganancias',
        start_url: '/',
        display: 'standalone',
        background_color: '#f4f8fd',
        theme_color: '#1565c0',
        icons: [
          { src: 'logo.png', sizes: '512x512', type: 'image/png' },
          { src: 'logo.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
