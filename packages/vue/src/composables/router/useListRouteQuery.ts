/**
 * 列表页 query 与 sessionStorage 的同步 / 恢复工具。
 *
 * 负责筛选条件与页码写入 URL，并在从编辑页返回时恢复列表状态。
 * 依赖 vue-router。
 */
import type { HistoryState, LocationQuery, LocationQueryRaw, RouteLocationRaw } from 'vue-router'
import { computed, isRef, onMounted, watch, type ComputedRef, type Ref } from 'vue'
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router'

const LIST_RETURN_PREFIX = 'infra-list-return:'
export const LIST_RETURN_STATE_KEY = 'infraListReturn'

export function parseRouteQueryValue(value: unknown): string {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return String(value[0] ?? '')
  return ''
}

export function readPageFromRoute(query: LocationQuery): number {
  const page = Number.parseInt(parseRouteQueryValue(query.page), 10)
  return page > 0 ? page : 1
}

export function filtersMatchRouteQuery(
  fields: Record<string, Ref<string>>,
  query: LocationQuery,
): boolean {
  for (const [key, field] of Object.entries(fields)) {
    if (field.value.trim() !== parseRouteQueryValue(query[key])) return false
  }
  return true
}

function normalizeQueryEntry(value: unknown): string {
  return parseRouteQueryValue(value)
}

export function buildListQueryFromState(
  fields: Record<string, Ref<string>>,
  page: Ref<number>,
): LocationQueryRaw {
  const next: LocationQueryRaw = {}
  for (const [key, field] of Object.entries(fields)) {
    const value = field.value.trim()
    if (value) next[key] = value
  }
  if (page.value > 1) next.page = String(page.value)
  return next
}

function queriesEqual(a: LocationQuery, b: LocationQueryRaw): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  for (const key of keys) {
    if (normalizeQueryEntry(a[key]) !== normalizeQueryEntry(b[key])) return false
  }
  return true
}

function toLocationQueryRaw(query: LocationQuery | LocationQueryRaw): LocationQueryRaw {
  const next: LocationQueryRaw = {}
  for (const [key, value] of Object.entries(query)) {
    if (value == null || value === '') continue
    next[key] = value
  }
  return next
}

function hasQueryKeys(query: LocationQueryRaw): boolean {
  return Object.keys(query).length > 0
}

export function stashListReturn(listPath: string, query: LocationQueryRaw): void {
  if (!listPath || !hasQueryKeys(query)) return
  try {
    sessionStorage.setItem(`${LIST_RETURN_PREFIX}${listPath}`, JSON.stringify(query))
  } catch {
    /* private mode / quota */
  }
}

export function readListReturn(listPath: string): LocationQueryRaw {
  if (!listPath) return {}
  try {
    if (typeof sessionStorage === 'undefined') return {}
    const raw = sessionStorage.getItem(`${LIST_RETURN_PREFIX}${listPath}`)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as LocationQueryRaw
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function resolveListReturnQuery(
  listPath: string,
  routeQuery: LocationQuery = {},
): LocationQueryRaw {
  const stashed = readListReturn(listPath)
  const fromRoute = toLocationQueryRaw(routeQuery)
  if (!hasQueryKeys(stashed)) return fromRoute
  if (!hasQueryKeys(fromRoute)) return stashed
  return { ...stashed, ...fromRoute }
}

export function mergeListReturnQuery(
  routeQuery: LocationQuery,
  listPath: string,
): LocationQueryRaw {
  return resolveListReturnQuery(listPath, routeQuery)
}

function buildListRouteTarget(
  listPath: string,
  query: LocationQueryRaw,
  state?: HistoryState,
): RouteLocationRaw {
  const base: RouteLocationRaw = { path: listPath, query }
  return state ? { ...base, state } : base
}

export function preserveListQueryOnEditReplace(
  editPath: string,
  routeQuery: LocationQuery = {},
): RouteLocationRaw {
  return { path: editPath, query: toLocationQueryRaw(routeQuery) }
}

export function useListRouteQuery(
  fields: Record<string, Ref<string>>,
  page: Ref<number>,
  options: { listPath?: string } = {},
) {
  const route = useRoute()
  const router = useRouter()
  const listPath = options.listPath ?? route.path
  let fromRoute = false

  const listQuery = computed(() => buildListQueryFromState(fields, page))

  function persistListState(): LocationQueryRaw {
    const next = listQuery.value
    stashListReturn(listPath, next)
    return next
  }

  function applyRouteQuery(query: LocationQuery): void {
    fromRoute = true
    const nextPage = readPageFromRoute(query)
    if (page.value !== nextPage) page.value = nextPage
    for (const [key, field] of Object.entries(fields)) {
      const value = parseRouteQueryValue(query[key])
      if (field.value !== value) field.value = value
    }
    fromRoute = false
  }

  applyRouteQuery(route.query)

  function restoreFromStashIfReturnNavigation(): void {
    if (typeof history === 'undefined') return
    const state = history.state as HistoryState | null
    if (state?.[LIST_RETURN_STATE_KEY] !== listPath) return
    const stashed = readListReturn(listPath)
    if (!hasQueryKeys(stashed)) return
    if (queriesEqual(route.query, stashed)) return
    applyRouteQuery(stashed as LocationQuery)
    void router.replace(buildListRouteTarget(listPath, stashed))
  }

  onMounted(restoreFromStashIfReturnNavigation)

  onBeforeRouteLeave(() => {
    persistListState()
  })

  watch(
    listQuery,
    (next) => {
      if (fromRoute) return
      stashListReturn(listPath, next)
      if (!queriesEqual(route.query, next)) {
        const target =
          typeof route.name === 'string'
            ? { name: route.name, query: next }
            : { path: route.path, query: next }
        void router.replace(target)
      }
    },
    { deep: true, immediate: true },
  )

  watch(
    () => route.query,
    (query) => {
      if (fromRoute) return
      applyRouteQuery(query)
      stashListReturn(listPath, resolveListReturnQuery(listPath, query))
    },
    { deep: true },
  )

  return { listQuery, persistListState }
}

export function withListQuery(
  to: string | { name: string; params?: Record<string, string | number> },
  query: LocationQuery | LocationQueryRaw | ComputedRef<LocationQueryRaw>,
  listPath?: string,
): RouteLocationRaw {
  const raw = isRef(query) ? query.value : query
  const next = toLocationQueryRaw(raw)
  if (listPath) stashListReturn(listPath, next)
  if (typeof to === 'string') return { path: to, query: next }
  return { ...to, query: next }
}

export function buildListEditTarget(
  editTo: string | { name: string; params?: Record<string, string | number> },
  fields: Record<string, Ref<string>>,
  page: Ref<number>,
  listPath: string,
): RouteLocationRaw {
  const query = buildListQueryFromState(fields, page)
  stashListReturn(listPath, query)
  if (typeof editTo === 'string') return { path: editTo, query }
  return { ...editTo, query }
}

export function useListReturnStash(listPath: string): void {
  const route = useRoute()
  onMounted(() => {
    stashListReturn(listPath, resolveListReturnQuery(listPath, route.query))
  })
  watch(
    () => route.query,
    (query) => {
      stashListReturn(listPath, resolveListReturnQuery(listPath, query))
    },
    { deep: true },
  )
}

export function pushListReturn(
  router: ReturnType<typeof useRouter>,
  listPath: string,
  routeQuery: LocationQuery = {},
) {
  const query = resolveListReturnQuery(listPath, routeQuery)
  stashListReturn(listPath, query)
  return router.push(
    buildListRouteTarget(listPath, query, { [LIST_RETURN_STATE_KEY]: listPath }),
  )
}
