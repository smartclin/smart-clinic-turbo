import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,            // Use global `expect`, `it`, etc.
    environment: 'jsdom',     // Required for DOM testing
    setupFiles: './vitest.setup.ts', // Vitest setup file
    include: ['**/*.test.{ts,tsx}'], // Match your test files
    coverage: {
      provider: 'istanbul',
      reporter: ['text', 'json', 'html'],
    },
    deps: {
     },
  },
});
