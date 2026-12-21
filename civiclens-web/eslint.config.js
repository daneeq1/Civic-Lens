import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import ts from 'typescript-eslint'

export default ts.config(
  {
    ignores: [
      '**/dist/', '**/generated/', '**/coverage/', 'playwright-report/', 'test-results/',
      // Native app projects: Gradle output and the web files Capacitor copies in.
      'mobile/android/**/build/', 'mobile/android/app/src/main/assets/', 'mobile/ios/App/App/public/', 'mobile/www/',
    ],
  },
  js.configs.recommended,
  ...ts.configs.strict,
  {
    languageOptions: { globals: globals.node },
    rules: {
      // Used where the type system cannot see a check made just before.
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-namespace': ['error', { allowDeclarations: true }],
      'no-console': 'error',
    },
  },
  { files: ['**/scripts/**'], rules: { 'no-console': 'off' } },
  {
    files: ['frontend/src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
)
