import antfu from '@antfu/eslint-config'

export default antfu({
  formatters: false,
  rules: {
    'vue/multi-word-component-names': 'off',
    'test/no-import-node-test': 'off',
  },
})
