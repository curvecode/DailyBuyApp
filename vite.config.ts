import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          name: 'Minimalist Shop Admin',
          short_name: 'ShopAdmin',
          description: 'Quản lý bán hàng & đơn hàng shop tối giản',
          theme_color: '#000000',
          background_color: '#f9f9f9',
          display: 'standalone',
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg}']
        }
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          orders: path.resolve(__dirname, 'orders.html'),
          stats: path.resolve(__dirname, 'stats.html'),
          inventory: path.resolve(__dirname, 'inventory.html'),
          settings: path.resolve(__dirname, 'settings.html'),
        },
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
