<script setup lang="ts">
import { ref } from 'vue'

import DemoSwitch from './DemoSwitch.vue'

const compact = ref(true)
const restore = ref(false)
const followSystem = ref(true)
</script>

<template>
  <div class="demo-scope demo-surface demo-gallery">
    <div class="demo-gallery__form">
      <DemoSwitch v-model="compact" label="紧凑密度" hint="列表与网格减少留白。" />
      <DemoSwitch v-model="restore" label="启动时恢复上次会话" hint="重新打开上次浏览的资源。" />
      <DemoSwitch
        v-model="followSystem"
        label="跟随系统主题"
        hint="由桌面端策略控制（禁用示例）。"
        disabled
      />
    </div>
    <p class="demo-gallery__caption">
      开关使用原生复选框语义；空格键切换，禁用项不进入 Tab 顺序。
    </p>
  </div>
</template>
