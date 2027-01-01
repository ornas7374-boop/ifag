import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // أدوات المهارات المثبّتة من مستودعات خارجية — ليست كود المشروع
    ".agents/**",
    "studyverse/**",
    ".claude/**",
    // standalone static site (vendored minified libs)
    "coffee-site/**",
  ]),
]);

export default eslintConfig;
