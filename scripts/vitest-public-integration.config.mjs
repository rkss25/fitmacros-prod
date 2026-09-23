import { defineConfig } from "vitest/config";
import base from "../vitest.config.js";

// Match Expo's automatic JSX transform without changing the legacy test suite.
export default defineConfig({
  ...base,
  esbuild: { jsx: "automatic" },
  test: {
    ...base.test,
    include: ["src/features/public/modern/**/*.spec.{jsx,tsx}"],
  },
});
