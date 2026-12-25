import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

export default [
  { ignores: ["dist", "dist-ssr"] },
  js.configs.recommended,
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: {
        ...globals.browser,
        __BUILD_VERSION__: "readonly",
        __BUILD_YEAR__: "readonly",
      },
      parserOptions: {
        ecmaVersion: "latest",
        ecmaFeatures: { jsx: true },
        sourceType: "module",
      },
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Routes export a `metadata` object beside their component; ToastContext sits beside its provider.
      "react-refresh/only-export-components": [
        "warn",
        {
          allowConstantExport: true,
          allowExportNames: ["metadata", "ToastContext"],
        },
      ],
      // Core no-unused-vars can't see names used only in JSX (no eslint-plugin-react),
      // so capitalised and underscore names are exempt.
      "no-unused-vars": [
        "error",
        {
          varsIgnorePattern: "^[A-Z_]",
          argsIgnorePattern: "^[A-Z_]",
          ignoreRestSiblings: true,
        },
      ],
    },
  },
  {
    // Sent to the browser as written, so it keeps to syntax an old browser can parse: `catch` needs its name.
    files: ["src/services/reporting/**/*.js"],
    rules: {
      "no-empty": ["error", { allowEmptyCatch: true }],
      "no-unused-vars": ["error", { caughtErrors: "none" }],
    },
  },
  {
    // Build scripts run in Node, not a browser.
    files: ["scripts/**/*.js"],
    languageOptions: { globals: globals.node },
  },
];
