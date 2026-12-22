import { defineConfig } from 'vitest/config';

export default defineConfig({
  build: { target: 'safari16.4', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  test: { include: ['tests/**/*.test.ts'] },
});
