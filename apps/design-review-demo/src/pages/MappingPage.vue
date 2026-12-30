<script setup lang="ts">
import { computed } from 'vue'

import { DesignReviewStatusBadges, buildReviewModel, useDesignReview } from '@infra/design-review'
import type { DesignReviewCatalog, ReviewState } from '@infra/design-review'

interface MappingRow {
  kind: 'component' | 'scenario'
  id: string
  name: string
  category: string
  status: ReviewState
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
    status: component.status,
    paths: component.implementation?.paths ?? [],
    notes: component.implementation?.notes ?? '',
  })),
  ...props.catalog.scenarios.map((scenario) => ({
    kind: 'scenario' as const,
    id: scenario.id,
    name: scenario.title,
    category: '场景',
    status: scenario.status,
    paths: scenario.implementation?.paths ?? [],
    notes: scenario.implementation?.notes ?? '',
  })),
])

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
        把规范条目与真实代码位置放在一起看。表格从本次审查目录派生，点击“查看”进入对应条目的完整规范。
      </p>
    </header>

    <div class="demo-context">
      <span class="demo-context__item">
        组件 <strong>{{ model.summary.components.total }}</strong> · 场景
        <strong>{{ model.summary.scenarios.total }}</strong>
      </span>
      <span class="demo-context__item">
        设计已通过 <strong>{{ model.summary.approved }}</strong> · 已实现
        <strong>{{ model.summary.implemented }}</strong> · 漂移
        <strong>{{ model.summary.drifted }}</strong>
      </span>
    </div>

    <div class="demo-table-wrap">
      <table class="demo-table">
        <thead>
          <tr>
            <th scope="col">类型</th>
            <th scope="col">名称</th>
            <th scope="col">状态</th>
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
            <td><DesignReviewStatusBadges :status="row.status" /></td>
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
      “落地位置”来自 catalog 的 <span class="demo-code">implementation</span> 字段。示例指向本 demo 内的示例实现；真实项目应指向自己的组件与页面，审查台本身不校验文件是否存在。
    </p>
  </div>
</template>
