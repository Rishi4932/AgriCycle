import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['apps/web/src/**/*.test.{ts,tsx}', 'packages/engine/src/**/*.test.ts'],
    environment: 'node',
    clearMocks: true,
  },
});