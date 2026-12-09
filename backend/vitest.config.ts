import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: false,
    testTimeout: 30000,
    hookTimeout: 180000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/modules/**/*.ts', 'src/utils/**/*.ts', 'src/middlewares/**/*.ts'],
      exclude: ['src/**/*.schema.ts', 'src/**/*.routes.ts'],
    },
  },
});
