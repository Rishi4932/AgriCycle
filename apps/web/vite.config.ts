import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['agricycle.svg'],
    manifest: {
      name: 'AgriCycle', short_name: 'AgriCycle', description: 'Turn crop residue into value, not smoke.',
      theme_color: '#07130e', background_color: '#07130e', display: 'standalone', start_url: '/',
      icons: [{ src: '/agricycle.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
    },
    workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2,json}'], navigateFallback: 'index.html' },
  })],
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true } },
  },
});