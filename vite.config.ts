import { defineConfig } from 'vite-plus'

// Format, lint and type check for the whole repo. `vp check` reads this file.
// Each app keeps its own build config next to its package.json.
export default defineConfig({
  staged: {
    '*': 'vp check --fix',
  },
  fmt: {
    semi: false,
    singleQuote: true,
    ignorePatterns: [
      '**/routeTree.gen.ts',
      '**/worker-configuration.d.ts',
      '**/drizzle/**',
      '**/CHANGELOG.md',
    ],
  },
  lint: {
    ignorePatterns: ['**/routeTree.gen.ts', '**/worker-configuration.d.ts', '**/drizzle/**'],
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    rules: {
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
    options: { typeAware: true, typeCheck: true },
  },
})
