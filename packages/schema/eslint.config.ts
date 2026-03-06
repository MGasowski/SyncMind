import { defineConfig } from "eslint/config";

import { baseConfig } from "@syncmind/eslint-config/base";

export default defineConfig(
  {
    ignores: ["dist/**"],
  },
  baseConfig,
);
