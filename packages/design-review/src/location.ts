import type { ReviewListDensity, ReviewMotionMode, ReviewZoom } from './types'

export type ReviewRoute =
  | { view: 'overview' }
  | { view: 'coverage' }
  | { view: 'components'; componentId?: string }
  | { view: 'scenarios'; scenarioId?: string }
  | { view: 'page'; pageId: string }

export interface ReviewLocationState {
  route: ReviewRoute
  themeId?: string
  viewportId?: string
  zoom?: ReviewZoom
  motionMode?: ReviewMotionMode
  density?: ReviewListDensity
}

function decodeSegment(segment: string): string | null {
  try {
    return decodeURIComponent(segment)
  } catch {
    return null
  }
}

function parseRoute(segments: string[]): ReviewRoute {
  if (!segments.length) {
    return { view: 'overview' }
  }
  if (segments[0] === 'overview') {
    return { view: 'overview' }
  }
  if (segments[0] === 'coverage') {
    return { view: 'coverage' }
  }
  if (segments[0] === 'components') {
    const componentId = segments[1] ? decodeSegment(segments[1]) : null
    return componentId ? { view: 'components', componentId } : { view: 'components' }
  }
  if (segments[0] === 'scenarios') {
    const scenarioId = segments[1] ? decodeSegment(segments[1]) : null
    return scenarioId ? { view: 'scenarios', scenarioId } : { view: 'scenarios' }
  }
  if (segments[0] === 'page' && segments[1]) {
    const pageId = decodeSegment(segments[1])
    return pageId ? { view: 'page', pageId } : { view: 'overview' }
  }
  return { view: 'overview' }
}

/**
 * 解析审查台 hash，例如：
 * - `#/components/filter-bar?theme=dark&viewport=narrow&zoom=scale&motion=reduce&density=compact`
 * - `#/scenarios/image-library`
 * - `#/page/foundations`
 * 无法识别的路径回退到总览；未知参数被忽略。
 */
export function parseReviewLocation(hash: string): ReviewLocationState {
  let raw = (hash ?? '').trim()
  if (raw.startsWith('#')) {
    raw = raw.slice(1)
  }
  if (!raw) {
    return { route: { view: 'overview' } }
  }

  let url: URL
  try {
    url = new URL(raw.startsWith('/') ? raw : `/${raw}`, 'http://design-review.local')
  } catch {
    return { route: { view: 'overview' } }
  }

  const route = parseRoute(url.pathname.split('/').filter(Boolean))
  const state: ReviewLocationState = { route }

  const themeId = url.searchParams.get('theme')
  if (themeId) {
    state.themeId = themeId
  }
  const viewportId = url.searchParams.get('viewport')
  if (viewportId) {
    state.viewportId = viewportId
  }
  const zoom = url.searchParams.get('zoom')
  if (zoom === 'actual' || zoom === 'scale') {
    state.zoom = zoom
  }
  const motion = url.searchParams.get('motion')
  if (motion === 'reduce') {
    state.motionMode = 'reduce'
  } else if (motion === 'slow') {
    state.motionMode = 'slow'
  } else if (motion === 'full') {
    state.motionMode = 'normal'
  }
  const density = url.searchParams.get('density')
  if (density === 'comfortable' || density === 'compact') {
    state.density = density
  }
  return state
}

/**
 * 生成审查台 hash。视图与选中项进入路径，预览上下文进入查询参数。
 */
export function serializeReviewLocation(state: ReviewLocationState): string {
  let path = '/overview'
  if (state.route.view === 'coverage') {
    path = '/coverage'
  } else if (state.route.view === 'components') {
    path = state.route.componentId
      ? `/components/${encodeURIComponent(state.route.componentId)}`
      : '/components'
  } else if (state.route.view === 'scenarios') {
    path = state.route.scenarioId
      ? `/scenarios/${encodeURIComponent(state.route.scenarioId)}`
      : '/scenarios'
  } else if (state.route.view === 'page') {
    path = `/page/${encodeURIComponent(state.route.pageId)}`
  }

  const params = new URLSearchParams()
  if (state.themeId) {
    params.set('theme', state.themeId)
  }
  if (state.viewportId) {
    params.set('viewport', state.viewportId)
  }
  if (state.zoom) {
    params.set('zoom', state.zoom)
  }
  if (state.motionMode) {
    params.set('motion', state.motionMode === 'normal' ? 'full' : state.motionMode)
  }
  if (state.density) {
    params.set('density', state.density)
  }
  const query = params.toString()
  return `#${path}${query ? `?${query}` : ''}`
}
