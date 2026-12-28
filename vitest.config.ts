import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      include: ["src/app.ts", "src/routes/**/*.ts", "src/services/**/*.ts"],
      exclude: ["src/server.ts", "src/config/env.ts"],
      reporter: ["text", "html"],
      thresholds: {
        lines: 70,
        functions: 70,
        branches: 60,
        statements: 70,
      },
    },
  },
});
