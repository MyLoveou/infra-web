/**
 * 通用选择集：单选、切换、区间选择、批量移除与清空。
 *
 * 适用于列表、表格、图库等需要 Ctrl / Shift 多选的场景。
 */
import { computed, ref, type ComputedRef, type Ref } from 'vue'

export type SelectionId = string | number

export interface UseSelectionOptions<T extends SelectionId = number> {
  initial?: T[]
}

export interface UseSelectionResult<T extends SelectionId = number> {
  selectedIds: Ref<T[]>
  selectedId: ComputedRef<T | null>
  anchorId: Ref<T | null>
  activeId: Ref<T | null>
  count: ComputedRef<number>
  isSelected: (id: T) => boolean
  select: (id: T) => void
  toggle: (id: T) => void
  selectRange: (orderedIds: readonly T[], toId: T) => void
  setSelected: (ids: readonly T[]) => void
  remove: (ids: readonly T[]) => void
  clear: () => void
}

export function useSelection<T extends SelectionId = number>(
  options: UseSelectionOptions<T> = {},
): UseSelectionResult<T> {
  const selectedIds = ref<T[]>([...(options.initial ?? [])]) as Ref<T[]>
  const anchorId = ref<T | null>(null) as Ref<T | null>
  const activeId = ref<T | null>(null) as Ref<T | null>

  const selectedId = computed(() => activeId.value)
  const count = computed(() => selectedIds.value.length)

  function isSelected(id: T): boolean {
    return selectedIds.value.includes(id)
  }

  function select(id: T): void {
    selectedIds.value = [id]
    anchorId.value = id
    activeId.value = id
  }

  function toggle(id: T): void {
    const has = selectedIds.value.includes(id)
    selectedIds.value = has
      ? selectedIds.value.filter((item) => item !== id)
      : [...selectedIds.value, id]
    anchorId.value = id
    activeId.value = selectedIds.value.includes(id)
      ? id
      : (selectedIds.value.at(-1) ?? null)
  }

  function selectRange(orderedIds: readonly T[], toId: T): void {
    const from = anchorId.value ?? toId
    const start = orderedIds.indexOf(from)
    const end = orderedIds.indexOf(toId)
    if (start < 0 || end < 0) {
      select(toId)
      return
    }
    const low = Math.min(start, end)
    const high = Math.max(start, end)
    selectedIds.value = orderedIds.slice(low, high + 1)
    if (anchorId.value === null) anchorId.value = from
    activeId.value = toId
  }

  function setSelected(ids: readonly T[]): void {
    selectedIds.value = [...new Set(ids)]
    activeId.value = selectedIds.value.at(-1) ?? null
    anchorId.value = activeId.value
  }

  function remove(ids: readonly T[]): void {
    const removed = new Set(ids)
    selectedIds.value = selectedIds.value.filter((id) => !removed.has(id))
    if (activeId.value === null || removed.has(activeId.value)) {
      activeId.value = selectedIds.value.at(-1) ?? null
    }
    if (anchorId.value !== null && removed.has(anchorId.value)) {
      anchorId.value = activeId.value
    }
  }

  function clear(): void {
    selectedIds.value = []
    anchorId.value = null
    activeId.value = null
  }

  return {
    selectedIds,
    selectedId,
    anchorId,
    activeId,
    count,
    isSelected,
    select,
    toggle,
    selectRange,
    setSelected,
    remove,
    clear,
  }
}
