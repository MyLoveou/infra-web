import type { CompletenessFilter, ScenarioReviewEntry } from './types'

export const completenessFilterLabels: Record<CompletenessFilter, string> = {
  all: '全部完整度',
  gaps: '有缺项',
  complete: '字段完整',
}

export const fidelityLabels: Record<NonNullable<ScenarioReviewEntry['fidelity']>, string> = {
  composition: '组件编排',
  page: '页面模板',
  full: '完整流程',
}
