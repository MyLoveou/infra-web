<script setup lang="ts">
import { computed, ref } from 'vue'

import DemoInput from './DemoInput.vue'

const name = ref('我的资料库')
const keyword = ref('')
const storagePath = ref('D:\\Media（由桌面端管理）')
const nameError = computed(() => (name.value.trim() ? '' : '名称不能为空'))
</script>

<template>
  <div class="demo-scope demo-surface demo-gallery">
    <div class="demo-gallery__form">
      <DemoInput
        v-model="name"
        label="资源库名称"
        placeholder="输入名称"
        :error="nameError"
        hint="最多 24 个字符"
      />
      <DemoInput
        v-model="keyword"
        label="搜索"
        type="search"
        placeholder="标题、标签或来源"
        hint="输入时会即时筛选；清空后恢复全部结果。"
      />
      <DemoInput
        v-model="storagePath"
        label="存储位置"
        disabled
        hint="路径由桌面端统一管理，示例中不可编辑。"
      />
    </div>
    <p class="demo-gallery__caption">
      清空“资源库名称”可查看错误态；聚焦输入框可查看焦点环。
    </p>
  </div>
</template>
