/**
 * Composables 统一出口。
 *
 * - data：异步请求、分页列表、选择集、自动轮询
 * - ui：剪贴板、防抖 ref、Toast
 * - router：列表 query 同步与返回状态恢复
 */
export { useAsync } from './data/useAsync'
export type { UseAsyncOptions, UseAsyncResult } from './data/useAsync'
export { useAutoRefresh } from './data/useAutoRefresh'
export type { UseAutoRefreshOptions, UseAutoRefreshResult } from './data/useAutoRefresh'
export { usePagedList } from './data/usePagedList'
export type {
  PageParams,
  PagedFetcher,
  PagedResult,
  UsePagedListOptions,
  UsePagedListResult,
} from './data/usePagedList'
export { useSelection } from './data/useSelection'
export type {
  SelectionId,
  UseSelectionOptions,
  UseSelectionResult,
} from './data/useSelection'
export {
  buildListEditTarget,
  buildListQueryFromState,
  filtersMatchRouteQuery,
  LIST_RETURN_STATE_KEY,
  mergeListReturnQuery,
  parseRouteQueryValue,
  preserveListQueryOnEditReplace,
  pushListReturn,
  readListReturn,
  readPageFromRoute,
  resolveListReturnQuery,
  stashListReturn,
  useListReturnStash,
  useListRouteQuery,
  withListQuery,
} from './router/useListRouteQuery'
export { useClipboard } from './ui/useClipboard'
export type { UseClipboardOptions, UseClipboardResult } from './ui/useClipboard'
export { useDebouncedRef } from './ui/useDebouncedRef'
export { removeToast, showToast, useToast } from './ui/useToast'
export type { ToastItem, ToastKind, UseToastResult } from './ui/useToast'
