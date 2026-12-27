import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  worker: { format: 'es' },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/engine/**', 'src/bots/bot.ts'],
      reporter: ['text', 'text-summary', 'json-summary'],
      thresholds: { lines: 100, functions: 100, statements: 100, branches: 95 },
    },
  },
});
