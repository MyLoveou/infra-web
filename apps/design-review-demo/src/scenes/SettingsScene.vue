<script setup lang="ts">
import { ref, watch } from 'vue'

import { useDesignReview } from '@infra/design-review'

import DemoButton from '../previews/DemoButton.vue'
import DemoInput from '../previews/DemoInput.vue'
import DemoShell from '../previews/DemoShell.vue'
import DemoSwitch from '../previews/DemoSwitch.vue'

const { theme } = useDesignReview()

const appearance = ref<'light' | 'dark'>(theme.value?.mode ?? 'light')
const dense = ref(false)
const restoreSession = ref(true)
const autoScan = ref(true)
const libraryName = ref('我的资料库')
const storagePath = ref('D:\\Media（由桌面端管理）')
const saved = ref(false)

const appearanceOptions: Array<{ value: 'light' | 'dark'; label: string }> = [
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
]

watch(
  () => theme.value?.mode,
  (mode) => {
    if (mode) {
      appearance.value = mode
    }
  },
)

function reset(): void {
  appearance.value = theme.value?.mode ?? 'light'
  dense.value = false
  restoreSession.value = true
  autoScan.value = true
  libraryName.value = '我的资料库'
  storagePath.value = 'D:\\Media（由桌面端管理）'
  saved.value = false
}

function save(): void {
  saved.value = true
}
</script>

<template>
  <div class="demo-scope demo-stage demo-settings-stage">
    <DemoShell active-section="资源库">
      <template #main>
        <div class="demo-lib">
          <div class="demo-lib__head">
            <h3 class="demo-lib__title">图片</h3>
            <span class="demo-lib__meta">设置弹窗覆盖在页面上方</span>
          </div>
          <div class="demo-skeleton" aria-hidden="true">
            <div v-for="index in 4" :key="index" class="demo-skeleton__card" />
          </div>
        </div>
      </template>
    </DemoShell>

    <div class="demo-settings-overlay">
      <section
        class="demo-settings demo-scope"
        :data-review-theme="appearance"
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-settings-title"
      >
        <header class="demo-settings__head">
          <div>
            <h3 id="demo-settings-title" class="demo-settings__title">设置</h3>
            <p class="demo-settings__desc">外观、密度与启动行为（示例）。</p>
          </div>
        </header>

        <section class="demo-settings__section">
          <p class="demo-settings__legend">外观</p>
          <div class="demo-segmented" role="group" aria-label="外观主题">
            <button
              v-for="option in appearanceOptions"
              :key="option.value"
              type="button"
              class="demo-segment"
              :aria-pressed="appearance === option.value"
              @click="appearance = option.value"
            >
              {{ option.label }}
            </button>
          </div>
          <p class="demo-gallery__caption">
            此处的主题切换只作用于示例弹窗；顶部工具栏控制整个审查台。
          </p>
        </section>

        <section class="demo-settings__section">
          <p class="demo-settings__legend">密度与启动</p>
          <DemoSwitch v-model="dense" label="紧凑密度" hint="列表与网格减少留白。" />
          <DemoSwitch
            v-model="restoreSession"
            label="启动时恢复上次会话"
            hint="重新打开上次浏览的资源。"
          />
          <DemoSwitch
            v-model="autoScan"
            label="自动扫描新文件"
            hint="由桌面端策略控制（禁用示例）。"
            disabled
          />
          <DemoInput v-model="libraryName" label="资源库名称" placeholder="输入名称" />
          <DemoInput
            v-model="storagePath"
            label="存储位置"
            disabled
            hint="路径由桌面端统一管理，示例中不可编辑。"
          />
        </section>

        <footer class="demo-settings__footer">
          <span v-if="saved" class="demo-settings__saved" role="status">
            已保存示例设置（未写入任何存储）。
          </span>
          <DemoButton variant="secondary" size="sm" @click="reset">取消</DemoButton>
          <DemoButton variant="primary" size="sm" @click="save">保存</DemoButton>
        </footer>
      </section>
    </div>
  </div>
</template>
