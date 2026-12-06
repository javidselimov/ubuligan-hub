import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/shared/config/tests/setup.ts"],
    css: false,
    exclude: [...configDefaults.exclude, "e2e/**"], // Playwright specs are not Vitest tests
    coverage: {
      provider: "v8",
      include: ["src/features/**", "src/entities/**", "src/shared/lib/**", "src/shared/api/**"],
      exclude: ["**/index.ts", "**/*.fixtures.ts"],
      thresholds: { lines: 80 },
    },
  },
});
