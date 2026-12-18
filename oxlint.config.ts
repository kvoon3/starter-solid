import { defineConfig } from 'oxlint'
import solidV2 from 'eslint-plugin-solid/configs/v2'

export default defineConfig({
  options: { typeAware: true },
  jsPlugins: ['eslint-plugin-solid'],
  ignorePatterns: ['**/*.gen.*', 'dist'],
  settings: solidV2.settings,
  rules: solidV2.rules,
})
