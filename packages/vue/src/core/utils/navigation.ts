/**
 * 判断列表 / 轮播是否还能继续向前。
 *
 * 当前索引之后仍有数据，或还有未加载的下一页、正在加载时，返回 true。
 */
export function canGoNext(
  index: number,
  length: number,
  hasMore: boolean,
  loadingMore: boolean,
): boolean {
  if (index < 0) return false
  if (index < length - 1) return true
  return hasMore || loadingMore
}
