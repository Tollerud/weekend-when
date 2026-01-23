import pluginNext from '@next/eslint-plugin-next'

export default [
  {
    plugins: {
      '@next/next': pluginNext,
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      ...pluginNext.configs.recommended.rules,
      ...pluginNext.configs['core-web-vitals'].rules,
    },
  },
]
