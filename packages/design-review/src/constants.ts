import type { ReviewViewport } from './types'

export const DEFAULT_VIEWPORTS: readonly ReviewViewport[] = [
  { id: 'wide', label: '宽屏 1440', width: 1440 },
  { id: 'narrow', label: '窄屏 390', width: 390 },
]

export const RESERVED_PAGE_IDS: readonly string[] = [
  'overview',
  'scenarios',
  'components',
  'coverage',
]
