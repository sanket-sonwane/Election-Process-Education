import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    setupFiles: ["./tests/setup.js"],
    environment: "node",
    // Each file runs in isolation with its own in-memory DB instance
    isolate: true,
    sequence: {
      // Run test files sequentially to avoid DB conflicts between suites
      concurrent: false,
    },
  },
});
