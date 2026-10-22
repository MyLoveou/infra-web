import { fileURLToPath } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

const source = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  plugins: [
    vue(),
    dts({
      processor: 'vue',
      entryRoot: 'src',
      include: ['src'],
      insertTypesEntry: true,
    }),
  ],
  build: {
    lib: {
      entry: {
        index: source('./src/index.ts'),
        core: source('./src/core/index.ts'),
        composables: source('./src/composables/index.ts'),
        components: source('./src/components/index.ts'),
        directives: source('./src/directives/index.ts'),
      },
      formats: ['es'],
      fileName: (_format, entryName) =>
        entryName === 'index' ? 'index.js' : `${entryName}/index.js`,
      cssFileName: 'infra-vue',
    },
    rollupOptions: {
      external: ['vue', 'vue-router'],
    },
    sourcemap: true,
  },
})
