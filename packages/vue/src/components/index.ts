/**
 * 组件统一出口。
 *
 * - layout：页面级骨架（列表 / 表单）
 * - feedback：加载、空态、错误、确认、Toast
 * - data：分页、分页器、媒体卡片
 * - form：图片 URL + 上传
 * - navigation：视图切换
 */
export { default as AppConfirmDialog } from './feedback/AppConfirmDialog.vue'
export { default as AppEmptyState } from './feedback/AppEmptyState.vue'
export { default as AppErrorState } from './feedback/AppErrorState.vue'
export { default as AppToastHost } from './feedback/AppToastHost.vue'
export { default as AppFormShell } from './layout/AppFormShell.vue'
export { default as AppListShell } from './layout/AppListShell.vue'
export { default as AppReadonlyBanner } from './layout/AppReadonlyBanner.vue'
export { default as AppMediaCard } from './data/AppMediaCard.vue'
export { default as AppPager } from './data/AppPager.vue'
export { default as AppPagination } from './data/AppPagination.vue'
export { default as AppImageUrlWithUpload } from './form/AppImageUrlWithUpload.vue'
export { default as AppViewSwitch } from './navigation/AppViewSwitch.vue'
export type { FormSection, ViewSwitchItem } from './types'
