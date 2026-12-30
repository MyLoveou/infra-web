<script setup lang="ts">
import { ref } from 'vue'

import DemoButton from './DemoButton.vue'
import DemoDialog from './DemoDialog.vue'

const result = ref<'confirm' | 'cancel' | null>(null)
</script>

<template>
  <div class="demo-scope demo-surface demo-gallery">
    <div class="demo-dialog-stage">
      <p class="demo-dialog-stage__mock">被遮罩的页面（示例）</p>
      <DemoDialog
        v-if="result === null"
        title="移入回收站？"
        description="将把 3 个资源移入回收站，可在回收站中恢复。示例环境不会修改任何真实数据。"
        confirm-label="移入回收站"
        danger
        @confirm="result = 'confirm'"
        @cancel="result = 'cancel'"
      />
    </div>
    <div class="demo-gallery__row">
      <p class="demo-gallery__caption">
        {{
          result === null
            ? '点击按钮查看结果。'
            : result === 'confirm'
              ? '结果：已确认移入回收站（示例）。'
              : '结果：已取消，未做更改。'
        }}
      </p>
      <DemoButton v-if="result !== null" variant="secondary" size="sm" @click="result = null">
        重新打开
      </DemoButton>
    </div>
  </div>
</template>
