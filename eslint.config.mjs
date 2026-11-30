import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

/** core 层隔离违规的统一提示（物理架构红线）。 */
const CORE_ISOLATION_MESSAGE =
  'core 层必须保持为纯逻辑状态机，严禁直接操作 DOM 或依赖 ui 层。';

export default tseslint.config(
  { ignores: ['dist/**', '.verify-artifacts/**', 'test-results/**'] },

  eslint.configs.recommended,
  ...tseslint.configs.recommended,

  // 全局：显式 any 一律禁止
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },

  // 架构物理隔离：core 层零 DOM、零 ui 依赖
  {
    files: ['src/core/**/*.ts'],
    rules: {
      'no-restricted-globals': [
        'error',
        { name: 'window', message: CORE_ISOLATION_MESSAGE },
        { name: 'document', message: CORE_ISOLATION_MESSAGE },
        { name: 'navigator', message: CORE_ISOLATION_MESSAGE },
        { name: 'localStorage', message: CORE_ISOLATION_MESSAGE },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['../ui/*', '**/ui/*'], message: CORE_ISOLATION_MESSAGE },
          ],
        },
      ],
    },
  },

  // 作弊补丁防线：禁止 setTimeout（改用 requestAnimationFrame 或明确事件回调）
  {
    files: ['src/**/*.ts', 'src/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'CallExpression[callee.name="setTimeout"]',
          message: '禁止使用 setTimeout，请改用 requestAnimationFrame 或明确事件回调。',
        },
      ],
    },
  },
);
