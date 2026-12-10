import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: { outDir: 'build', target: 'es2020' },
  server: { host: '127.0.0.1', port: 3000 },
  test: { environment: 'jsdom', globals: true, setupFiles: ['./src/setupTests.js'] },
});
