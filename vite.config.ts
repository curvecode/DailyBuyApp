import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';
import { defineConfig } from 'vite';

function resolveBasePath(): string {
  if (process.env.VITE_BASE_PATH) {
    const custom = process.env.VITE_BASE_PATH.trim();
    const withLeading = custom.startsWith('/') ? custom : `/${custom}`;
    return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
  }

  if (process.env.GITHUB_ACTIONS === 'true' && process.env.GITHUB_REPOSITORY) {
    const [owner, repo] = process.env.GITHUB_REPOSITORY.split('/');
    if (repo && owner && repo.toLowerCase() === `${owner.toLowerCase()}.github.io`) {
      return '/';
    }
    if (repo) {
      return `/${repo}/`;
    }
  }

  return '/';
}

export default defineConfig(() => {
  const base = resolveBasePath();

  return {
    base,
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
          start_url: base,
          scope: base,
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
