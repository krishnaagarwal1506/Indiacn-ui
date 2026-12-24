import { fileURLToPath } from 'node:url';

import { configDefaults, defineConfig } from 'vitest/config';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  resolve: {
    alias: [{ find: /^@\//, replacement: `${root}` }],
  },
  test: {
    environment: 'jsdom',
    /* Full-page block tests can pass the default 5s on a busy CI machine. */
    testTimeout: 20_000,
    setupFiles: ['./vitest.setup.ts'],
    include: ['**/*.test.{ts,tsx}'],
    exclude: [...configDefaults.exclude, '.next/**', '_resource_UX4G@2.0.8/**', 'docs/**'],
  },
});
