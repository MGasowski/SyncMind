import { defineConfig } from "eslint/config";

import { baseConfig, restrictEnvAccess } from "@syncmind/eslint-config/base";
import { reactConfig } from "@syncmind/eslint-config/react";

export default defineConfig(
  {
    ignores: [".nitro/**", ".output/**", ".tanstack/**"],
  },
  baseConfig,
  reactConfig,
  restrictEnvAccess,
);
