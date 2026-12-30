import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
// @ts-expect-error plain script without types
import { copyAssets } from './scripts/copy-assets.mjs';

// Stops the built site from sending requests anywhere but its own host.
// Build only: the dev server needs inline scripts for hot reload.
const contentSecurityPolicy = (): Plugin => ({
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      injectTo: 'head-prepend',
      attrs: {
        'http-equiv': 'Content-Security-Policy',
        content: [
          "default-src 'self'",
          "script-src 'self' 'wasm-unsafe-eval'",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob:",
          "font-src 'self' data:",
          "connect-src 'self'",
          "worker-src 'self' blob:",
          "object-src 'none'",
          "form-action 'none'",
        ].join('; '),
      },
    },
  ],
});

export default defineConfig({
  base: '/',
  plugins: [react(), contentSecurityPolicy(), { name: 'copy-assets', buildStart: () => copyAssets() }],
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['@okathira/ghostpdl-wasm'] },
});
