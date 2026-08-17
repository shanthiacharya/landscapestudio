import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Vite resolves the `@/*` paths from tsconfig.json natively — no plugin needed.
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'node',
    // Deterministic suites only. The live-LLM evals live in evals/ and are run
    // on demand via `npm run eval`, since they cost real API calls.
    include: ['lib/__tests__/**/*.test.ts'],
  },
});
