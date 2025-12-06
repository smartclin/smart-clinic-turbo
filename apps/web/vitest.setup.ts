import '@testing-library/jest-dom'; // Add jest-dom matchers
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Clean up DOM after each test
afterEach(() => {
  cleanup();
});

// Optional: Mock global fetch if using tRPC/BetterAuth calls
global.fetch = global.fetch || ((...args) => Promise.resolve({ json: () => ({}) }) as any);
