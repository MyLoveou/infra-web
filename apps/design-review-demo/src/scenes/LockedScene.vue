<script setup lang="ts">
import { ref } from 'vue'

import DemoButton from '../previews/DemoButton.vue'
import DemoInput from '../previews/DemoInput.vue'
import DemoShell from '../previews/DemoShell.vue'

const sections = ['资源库', '合集', '隐私库', '回收站']

const code = ref('')
const error = ref('')
const unlocked = ref(false)

function unlock(): void {
  const value = code.value.trim()
  if (!value) {
    error.value = '请输入访问口令'
    return
  }
  if (value !== 'design') {
    error.value = '口令不正确，请重试'
    return
  }
  error.value = ''
  code.value = ''
  unlocked.value = true
}

function relock(): void {
  unlocked.value = false
  code.value = ''
  error.value = ''
}
</script>

<template>
  <DemoShell active-nav="图片" active-section="隐私库" :sections="sections">
    <template #main>
      <div class="demo-lock">
        <template v-if="!unlocked">
          <div class="demo-lock__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
              <rect
                x="5"
                y="11"
                width="14"
                height="9"
                rx="2"
                stroke="currentColor"
                stroke-width="1.8"
              />
              <path
                d="M8 11V8a4 4 0 0 1 8 0v3"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
              />
            </svg>
          </div>
          <h3 class="demo-state__title">隐私库已锁定</h3>
          <p class="demo-state__desc">
            输入访问口令后才能查看。示例口令为 <code>design</code>，仅用于演示交互。
          </p>
          <form class="demo-lock__form" @submit.prevent="unlock">
            <DemoInput
              v-model="code"
              label="访问口令"
              type="password"
              placeholder="输入演示口令"
              :error="error"
              hint="示例口令：design（未接入真实鉴权）"
            />
            <DemoButton type="submit" variant="primary">解锁</DemoButton>
          </form>
        </template>
        <template v-else>
          <h3 class="demo-state__title">隐私库（演示）</h3>
          <p class="demo-state__desc">
            已解锁。真实项目在此接入系统凭据或生物识别，并加载自己的内容。
          </p>
          <div class="demo-state__actions">
            <DemoButton variant="secondary" @click="relock">重新锁定</DemoButton>
          </div>
        </template>
      </div>
    </template>
  </DemoShell>
</template>
