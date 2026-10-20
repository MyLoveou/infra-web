/**
 * Vue 插件：一次性注册全部通用组件。
 *
 * 适合希望全局使用 `<AppListShell>` 等组件的应用；按需引入时可直接从
 * `@infra/vue` 导入，不必安装插件。
 */
import type { App } from 'vue'

import {
  AppConfirmDialog,
  AppEmptyState,
  AppErrorState,
  AppFormShell,
  AppImageUrlWithUpload,
  AppListShell,
  AppMediaCard,
  AppPager,
  AppPagination,
  AppReadonlyBanner,
  AppToastHost,
  AppViewSwitch,
} from './components'

export const components = {
  AppConfirmDialog,
  AppEmptyState,
  AppErrorState,
  AppFormShell,
  AppImageUrlWithUpload,
  AppListShell,
  AppMediaCard,
  AppPager,
  AppPagination,
  AppReadonlyBanner,
  AppToastHost,
  AppViewSwitch,
}

export function install(app: App): void {
  for (const [name, component] of Object.entries(components)) {
    app.component(name, component)
  }
}

export default { install }
