import antfu from '@antfu/eslint-config'

export default antfu({
  // 关闭 TypeScript / Vue / React 特有规则
  typescript: false,
  vue: false,
  react: false,
  env: {
    node: true,
    es2021: true,
  },
  // 可以覆盖规则
  rules: {
    'no-console': 'off', // Node 项目常用
    'node/prefer-global/process': 'off',
  },
})
