import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    cors: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    extensions: ['.jsx', '.js', '.tsx', '.ts', '.json'],
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // Prevents Vite from adding crossorigin attribute to script/link tags
    // which would cause CORS issues when serving from same-origin backend
    modulePreload: {
      polyfill: false,
    },
  },
  experimental: {
    renderBuiltUrl(filename) {
      return filename;
    }
  }
});
