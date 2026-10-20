<script setup lang="ts">
import {
  AppConfirmDialog,
  AppImageUrlWithUpload,
  AppListShell,
  AppPagination,
  AppToastHost,
  formatDateTime,
  formatFileSize,
  useClipboard,
  usePagedList,
  useToast,
} from '@infra/vue'
import { ref } from 'vue'

const allItems = Array.from({ length: 23 }, (_, index) => ({
  id: index + 1,
  title: `示例条目 ${index + 1}`,
}))

const list = usePagedList(
  async ({ page, pageSize }) => {
    const start = (page - 1) * pageSize
    return {
      count: allItems.length,
      results: allItems.slice(start, start + pageSize),
    }
  },
  { pageSize: 5 },
)

const dialogOpen = ref(false)
const imageUrl = ref('')
const { copied, copy } = useClipboard({ resetAfter: 1500 })
const toast = useToast()

const now = new Date()

function fakeUpload(file: File): Promise<string> {
  return Promise.resolve(URL.createObjectURL(file))
}
</script>

<template>
  <main class="page">
    <header class="page__header">
      <div>
        <p class="page__eyebrow">@infra/vue</p>
        <h1>Vue 3 前端二方包 Playground</h1>
      </div>
      <button type="button" class="button" @click="dialogOpen = true">打开确认框</button>
    </header>

    <section class="card">
      <AppListShell
        title="分页列表"
        subtitle="AppListShell + AppPager + usePagedList"
        :loading="list.loading.value"
        :error="list.error.value ? String(list.error.value) : null"
        :empty="list.items.value.length === 0"
        show-pager
        :page="list.page.value"
        :total-pages="list.totalPages.value"
        :count="list.total.value"
        @refresh="list.reload()"
        @update:page="list.setPage"
      >
        <ul class="list">
          <li v-for="item in list.items.value" :key="item.id">{{ item.title }}</li>
        </ul>
      </AppListShell>
    </section>

    <section class="card">
      <h2>工具方法</h2>
      <p>当前时间：{{ formatDateTime(now) }}</p>
      <p>文件大小：{{ formatFileSize(1536) }}</p>
      <div class="actions">
        <button type="button" class="button" @click="copy('infra')">
          {{ copied ? '已复制' : '复制文本' }}
        </button>
        <button
          type="button"
          class="button button--secondary"
          @click="toast.success('这是一条成功提示')"
        >
          显示 Toast
        </button>
      </div>
    </section>

    <section class="card">
      <h2>图片 URL + 上传</h2>
      <AppImageUrlWithUpload
        v-model="imageUrl"
        :upload="fakeUpload"
        hint="示例使用本地 object URL，不请求真实上传接口。"
        @error="toast.error('图片处理失败')"
      />
      <p v-if="imageUrl" class="muted">当前值：{{ imageUrl }}</p>
    </section>

    <AppPagination
      :page="list.page.value"
      :total-pages="list.totalPages.value"
      @update:page="list.setPage"
    />

    <AppConfirmDialog
      v-model:open="dialogOpen"
      title="确认操作"
      message="这是一个通用确认框示例。"
      @confirm="dialogOpen = false"
    />

    <AppToastHost />
  </main>
</template>

<style scoped>
.page {
  max-width: 760px;
  margin: 0 auto;
  padding: 32px 20px 64px;
  display: grid;
  gap: 20px;
  font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
  color: #1f2328;
}

.page__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

h1,
h2,
p {
  margin: 0;
}

h1 {
  font-size: 22px;
}

h2 {
  font-size: 15px;
  margin-bottom: 12px;
}

.page__eyebrow {
  color: #656d76;
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.card {
  padding: 16px;
  border: 1px solid #d0d7de;
  border-radius: 10px;
  background: #fff;
}

.list {
  margin: 0 0 16px;
  padding-left: 20px;
  display: grid;
  gap: 6px;
}

.actions {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.button {
  padding: 7px 14px;
  border: 1px solid #0969da;
  border-radius: 6px;
  background: #0969da;
  color: #fff;
  cursor: pointer;
  font: inherit;
}

.button--secondary {
  background: transparent;
  color: #0969da;
}

.muted {
  margin-top: 8px;
  color: #656d76;
  font-size: 13px;
  word-break: break-all;
}
</style>
