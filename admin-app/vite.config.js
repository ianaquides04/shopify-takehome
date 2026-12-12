import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  server: {
    host: '0.0.0.0',
    port: Number(
      process.env.FRONTEND_PORT ||
      process.env.PORT ||
      5173
    ),
    strictPort: true,
    allowedHosts: ['alan-contests-collective-volvo.trycloudflare.com'],

    proxy: {
      '/api': {
        target: `http://127.0.0.1:${process.env.BACKEND_PORT || 3001}`,
        changeOrigin: true,
      },
    },
  },
});