<script setup lang="ts">
import { computed } from 'vue'

import {
  DesignReviewGapList,
  buildReviewModel,
  getComponentGaps,
  getScenarioGaps,
  useDesignReview,
} from '@infra/design-review'
import type { DesignReviewCatalog, ReviewGap } from '@infra/design-review'

interface MappingRow {
  kind: 'component' | 'scenario'
  id: string
  name: string
  category: string
  gaps: ReviewGap[]
  paths: string[]
  notes: string
}

const props = defineProps<{
  catalog: DesignReviewCatalog
}>()

const { openComponent, openScenario } = useDesignReview()
const model = computed(() => buildReviewModel(props.catalog))

const rows = computed<MappingRow[]>(() => [
  ...props.catalog.components.map((component) => ({
    kind: 'component' as const,
    id: component.id,
    name: component.name,
    category: component.category ?? '未分类',
    gaps: getComponentGaps(component),
    paths: component.implementation?.paths ?? [],
    notes: component.implementation?.notes ?? '',
  })),
  ...props.catalog.scenarios.map((scenario) => ({
    kind: 'scenario' as const,
    id: scenario.id,
    name: scenario.title,
    category: '场景',
    gaps: getScenarioGaps(scenario),
    paths: scenario.implementation?.paths ?? [],
    notes: scenario.implementation?.notes ?? '',
  })),
])

const summary = computed(() => model.value.summary)

const previewGaps = computed(
  () => summary.value.missingPreviews.components + summary.value.missingPreviews.scenarios,
)
const implementationGaps = computed(
  () =>
    summary.value.missingImplementation.components +
    summary.value.missingImplementation.scenarios,
)

function open(row: MappingRow): void {
  if (row.kind === 'component') {
    openComponent(row.id)
  } else {
    openScenario(row.id)
  }
}
</script>

<template>
  <div class="demo-scope demo-surface demo-page demo-page--mapping">
    <header class="demo-page__head">
      <p class="demo-page__kicker">IMPLEMENTATION MAP</p>
      <h2 class="demo-page__title">实现映射</h2>
      <p class="demo-page__lead">
        把每个条目的目录缺项与登记的落地位置放在一起看。“字段完整”只表示 catalog 字段已填写，不代表设计已通过或实现已验证。
      </p>
    </header>

    <div class="demo-context">
      <span class="demo-context__item">
        组件 <strong>{{ summary.components.total }}</strong> · 场景
        <strong>{{ summary.scenarios.total }}</strong>
      </span>
      <span class="demo-context__item">
        组件规范待补 <strong>{{ summary.componentDocGaps }}</strong> · 场景流程待补
        <strong>{{ summary.scenarioFlowGaps }}</strong>
      </span>
      <span class="demo-context__item">
        缺少预览 <strong>{{ previewGaps }}</strong> · 未登记落地位置
        <strong>{{ implementationGaps }}</strong>
      </span>
    </div>

    <div class="demo-table-wrap">
      <table class="demo-table">
        <thead>
          <tr>
            <th scope="col">类型</th>
            <th scope="col">名称</th>
            <th scope="col">缺项</th>
            <th scope="col">落地位置</th>
            <th scope="col">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="`${row.kind}-${row.id}`">
            <td>{{ row.kind === 'component' ? '组件' : '场景' }}</td>
            <td>
              <strong class="demo-table__name">{{ row.name }}</strong>
              <span class="demo-code demo-table__id">{{ row.id }}</span>
              <span class="demo-table__category">{{ row.category }}</span>
            </td>
            <td><DesignReviewGapList :gaps="row.gaps" empty-text="字段完整" /></td>
            <td>
              <template v-if="row.paths.length">
                <span
                  v-for="path in row.paths"
                  :key="path"
                  class="demo-code demo-table__path"
                  :title="row.notes"
                >
                  {{ path }}
                </span>
              </template>
              <span v-else class="demo-table__empty">未登记</span>
            </td>
            <td>
              <button type="button" class="demo-text-link" @click="open(row)">查看</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="demo-callout">
      缺项来自 catalog 的结构检查；落地位置来自 <span class="demo-code">implementation.paths</span>。这里不判断设计是否通过、实现是否验证、代码与规范是否一致，也不检查路径对应的文件是否真实存在。
    </p>
  </div>
</template>
