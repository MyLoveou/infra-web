import type {
  ConsistencyStatus,
  DesignStatus,
  ImplementationStatus,
  ScenarioReviewEntry,
} from './types'

export const DESIGN_STATUSES: readonly DesignStatus[] = [
  'not-designed',
  'draft',
  'in-review',
  'approved',
  'changes-requested',
]

export const IMPLEMENTATION_STATUSES: readonly ImplementationStatus[] = [
  'not-started',
  'in-progress',
  'implemented',
  'verified',
]

export const CONSISTENCY_STATUSES: readonly ConsistencyStatus[] = [
  'unverified',
  'consistent',
  'drifted',
]

export const designStatusLabels: Record<DesignStatus, string> = {
  'not-designed': '未设计',
  draft: '草稿',
  'in-review': '待评审',
  approved: '已通过',
  'changes-requested': '需修改',
}

export const implementationStatusLabels: Record<ImplementationStatus, string> = {
  'not-started': '未开始',
  'in-progress': '实现中',
  implemented: '已实现待验收',
  verified: '已验证',
}

export const consistencyStatusLabels: Record<ConsistencyStatus, string> = {
  unverified: '未验证',
  consistent: '一致',
  drifted: '漂移',
}

export const designFilterLabels: Record<'all' | 'unapproved' | DesignStatus, string> = {
  all: '全部设计状态',
  unapproved: '未通过',
  ...designStatusLabels,
}

export const fidelityLabels: Record<NonNullable<ScenarioReviewEntry['fidelity']>, string> = {
  composition: '组件编排',
  page: '页面模板',
  full: '完整流程',
}
