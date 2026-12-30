<script setup lang="ts">
import DemoButton from './DemoButton.vue'

defineProps<{
  count: number
}>()

const emit = defineEmits<{
  clear: []
  remove: []
}>()
</script>

<template>
  <div class="demo-batch" role="region" aria-label="批量操作">
    <span class="demo-batch__count">已选 <strong>{{ count }}</strong> 项</span>
    <span class="demo-batch__spacer" />
    <DemoButton variant="ghost" size="sm" @click="emit('clear')">取消选择</DemoButton>
    <DemoButton variant="danger" size="sm" @click="emit('remove')">移入回收站</DemoButton>
  </div>
</template>
