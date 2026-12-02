import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "private/**",
      "**/data/**",
      "**/.npm-cache/**",
      "**/test-results/**",
      "**/playwright-report/**",
    ],
  },
  { ...js.configs.recommended, files: ["**/*.ts", "**/*.tsx"] },
  {
    ...js.configs.recommended,
    files: ["**/*.mjs"],
    languageOptions: {
      globals: { console: "readonly", process: "readonly", URL: "readonly" },
    },
  },
  tseslint.configs.recommended,
);
