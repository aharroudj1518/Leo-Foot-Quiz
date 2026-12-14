import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    // Windows Node can exhaust memory when several forks read the full question bank at once.
    ...(process.platform === 'win32' ? { pool: 'threads' as const, maxWorkers: 1 } : {}),
    include: ['tests/**/*.test.ts', 'tests/**/*.test.mjs'],
    environment: 'node',
  },
});
