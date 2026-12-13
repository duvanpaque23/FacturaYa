'use strict';

// Reglas de mantenibilidad usadas como indicadores antes y después de refactorizar.
module.exports = [
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: { module: 'writable', require: 'readonly', console: 'readonly' }
    },
    rules: {
      complexity: ['warn', 10],
      'max-lines-per-function': ['warn', { max: 40, skipBlankLines: true, skipComments: true }],
      'max-depth': ['warn', 3],
      'max-params': ['warn', 4],
      'no-magic-numbers': ['warn', { ignore: [0, 1, -1], ignoreArrayIndexes: true }],
      'no-var': 'warn',
      eqeqeq: 'warn',
      'prefer-const': 'warn'
    }
  }
];
