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
      entry: source('./src/index.ts'),
      formats: ['es'],
      fileName: 'index',
      cssFileName: 'infra-design-review',
    },
    rollupOptions: {
      external: ['vue'],
    },
    sourcemap: true,
  },
})
