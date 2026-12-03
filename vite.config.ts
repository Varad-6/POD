import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [react()],
  server: {
    port: 5173,
    watch: {
      ignored: ['**/uploads/**', '**/change-clean-code/**', '**/auth_info_baileys/**']
    },
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      },
      '/uploads': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      },
      '/salesorderinvoice': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      },
      '/slaesorderinvoice': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      },
      '/sap': {
        target: 'http://192.168.1.55:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
