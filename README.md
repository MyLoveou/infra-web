# infra web —— Vue 3 前端二方包

为内部 / 二方 Vue 3 项目提供可复用的**通用方法、composables 与组件**。这里只放通用机制，不放业务页面、业务字段或路由。

## 定位

- 单一包 `@infra/vue`，面向 Vue 3。
- `vue` 与 `vue-router` 为 peer 依赖；`vue-router` 用于列表页 query 同步与表单返回。
- 不绑定具体后端接口；上传、请求、鉴权刷新均通过配置注入。
- 已从 `my-tools-website` 迁移：`usePagedList`、列表 query 保持、`AdminListShell` / `AdminFormShell` / `AdminEmptyState` / `AdminToastHost` / `AdminImageUrlWithUpload`、JWT 刷新逻辑，并改为通用命名与可配置实现。

## 目录

```
web/
├─ packages/vue/
│  ├─ src/
│  │  ├─ core/          与 Vue 无关：http / storage / async / url / format / dom / theme / utils
│  │  ├─ composables/   data / ui / router 三组组合式函数
│  │  ├─ components/    layout / feedback / data / form / navigation
│  │  ├─ directives/    vClickOutside
│  │  ├─ index.ts       公共出口
│  │  └─ plugin.ts      全局组件注册
│  └─ tests/
└─ apps/playground/     本地预览（端口 5175）
```

## 开发

```bash
cd web
pnpm install
pnpm typecheck
pnpm test
pnpm build
pnpm dev          # playground，http://localhost:5175
```

## 使用

```bash
pnpm add @infra/vue vue vue-router
```

```ts
import {
  AppListShell,
  AppToastHost,
  createAuthHttpClient,
  usePagedList,
  useToast,
} from '@infra/vue'
import '@infra/vue/style.css'
```

也可以按功能从子路径导入，避免把整包入口带进构建图：

```ts
import { createHttpClient, createStorage } from '@infra/vue/core'
import { usePagedList, useToast } from '@infra/vue/composables'
import { AppListShell, AppToastHost } from '@infra/vue/components'
import { vClickOutside } from '@infra/vue/directives'
```

### 列表页示例

```ts
const list = usePagedList(
  ({ page, pageSize }) => http.get('/api/v1/items', { params: { page, page_size: pageSize } }),
  { pageSize: 20 },
)
```

`useListRouteQuery(fields, page)` 负责把筛选条件与页码同步到 URL，并支持从编辑页返回时恢复列表状态。

### 鉴权请求

```ts
const http = createAuthHttpClient({
  baseURL: '/api/v1',
  refreshPath: '/admin/auth/refresh/',
  proactiveRefreshSeconds: 120,
  onUnauthorized: () => router.replace({ name: 'login' }),
})

http.setTokens({ access, refresh })
```

### 图片上传

```vue
<AppImageUrlWithUpload
  v-model="cover"
  :upload="(file) => uploadImage(file)"
  :mirror="(url) => mirrorImage(url)"
  @error="toast.error('图片处理失败')"
/>
```

## 私有 npm 发布

1. 复制 `.npmrc.example` 为 `.npmrc`，填入私有 registry 与 token。
2. 确认 `publishConfig.access` 为 `restricted`。
3. 发布：

```bash
pnpm --filter @infra/vue publish
```

## 从 GitHub 安装

包位于 monorepo 子目录，使用 pnpm 的 `path` 协议：

```bash
pnpm add "git+ssh://git@github.com/MyLoveou/infra.git#path:/web/packages/vue"
```

包内 `prepare` 会在安装时自动构建 `dist`；也可以先在本仓库执行 `pnpm --filter @infra/vue build`。

如果使用 GitHub Packages，需要把 npm scope 改为 GitHub 账号/组织（例如 `@myloveou/vue`），或创建名为 `infra` 的组织；消费者 `.npmrc`：

```ini
@myloveou:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

## 工程约定

- ESM-first、TypeScript strict、`sideEffects` 仅保留 CSS。
- 不写全局样式；组件样式使用 CSS 变量与 scoped style，按需引入 `style.css`。
- 浏览器 API 必须有 SSR / 非浏览器降级。
- 组件只负责交互与可访问性，不绑定具体路由、接口或字段。
- 新增通用能力放 `src/` 对应目录；只有依赖 Vue 的才放 `composables/` 或 `components/`。

## 当前基线

- 工具：HTTP / 鉴权刷新 / 错误映射 / storage / cookie / debounce / throttle / retry / timeout / query / 媒体 URL / 日期 / 数字 / 文件大小 / 剪贴板 / 下载 / 主题 CSS / `EnumLabelMap` / `canGoNext`。
- Composables：`useAsync`、`usePagedList`、`useListRouteQuery`、`useListReturnStash`、`useDebouncedRef`、`useClipboard`、`useToast`、`useSelection`、`useAutoRefresh`。
- 组件：`AppListShell`、`AppFormShell`、`AppPager`、`AppPagination`、`AppEmptyState`、`AppErrorState`、`AppReadonlyBanner`、`AppConfirmDialog`、`AppToastHost`、`AppImageUrlWithUpload`、`AppViewSwitch`、`AppMediaCard`。
- 指令：`vClickOutside`。

## 从 `资源管理器` 迁移

已复制并适配（未修改源项目引用）：

- 工具：`EnumLabelMap`、`canGoNext`、`mapHttpError`、媒体 URL 解析 / 缓存戳、主题应用工具。
- Composables：`useSelection`、`useAutoRefresh`。
- 组件：`AppViewSwitch`、`AppMediaCard`。

暂未迁移：`VirtualGrid`、图片/视频/音频播放器、依赖 Naive UI 的卡片与滚动布局组件。它们对 `@tanstack/vue-virtual`、`viewerjs`、`video.js`、`howler`、`naive-ui` 等有直接依赖，建议后续按需以可选 peer 形式加入。
