/// <reference types="vitest" />
import { defineConfig } from 'vitest/config';
import path from 'path';
import { readFileSync } from 'node:fs';

export default defineConfig(({ mode }) => ({
  plugins: [
    {
      name: 'ngstarter-pdfium-test-asset',
      configureServer(server) {
        // Mirror the docs asset mapping for the browser tests.
        server.middlewares.use('/assets/embedpdf/pdfium.wasm', (_request, response) => {
          response.setHeader('Content-Type', 'application/wasm');
          response.end(readFileSync(path.resolve(__dirname, 'node_modules/@embedpdf/pdfium/dist/pdfium.wasm')));
        });
      },
    },
  ],
  resolve: {
    alias: {
      '@ngstarter-ui/components': path.resolve(__dirname, './projects/components'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    reporters: ['default'],
  },
  define: {
    'import.meta.vitest': mode !== 'production',
  },
}));
