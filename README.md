# infra web —— Vue 3 前端二方包与审查台基础设施

为内部 / 二方 Vue 3 项目提供可复用的**通用方法、composables 与组件**，以及**设计审查台基础设施**。这里只放通用机制与审查工具，不放业务页面、业务字段或路由，也不提供具体设计内容。

## 定位

- 两个包，面向 Vue 3：
  - `@infra/vue`：通用方法、composables、组件与指令。
  - `@infra/design-review`：组件审查台基础设施。不含令牌、主题、字体、布局、组件、场景或示例数据；每个业务项目在自己的仓库里提供这些内容，各项目的审查台互不互通。
- `@infra/vue` 中 `vue` 与 `vue-router` 为 peer 依赖；`vue-router` 用于列表页 query 同步与表单返回。`@infra/design-review` 只要求 `vue`。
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
├─ packages/design-review/
│  ├─ src/
│  │  ├─ components/    审查台外壳、预览容器、状态徽标
│  │  ├─ views/         总览 / 应用场景 / 组件设计 / 覆盖与实现
│  │  ├─ types.ts       目录与适配器契约
│  │  ├─ model.ts       校验、统计、筛选、覆盖计算
│  │  ├─ styles.css     中性的审查台样式（.dr-*）
│  │  └─ index.ts       公共出口
│  └─ tests/
├─ apps/playground/            本地预览（端口 5175）
└─ apps/design-review-demo/    审查台接入示例（端口 5176，private，仅开发）
```

## 开发

```bash
cd infra-web
pnpm install
pnpm typecheck
pnpm test
pnpm build                    # 构建 @infra/vue 与 @infra/design-review
pnpm dev                      # playground，http://localhost:5175
pnpm dev:design-review        # 先构建套件，再启动示例审查台，http://localhost:5176
pnpm build:design-review-demo # 仅验证示例应用的构建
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

## 设计审查台（`@infra/design-review`）

套件只提供审查机制：目录数据契约与结构校验、自动缺项与覆盖计算、预览容器、主题 / 视口 / 减少动效控制、等比缩放与测量读数、正常 / 慢放动效、总览 / 场景 / 组件 / 覆盖四个视图、场景与组件双向跳转、场景状态标签、列表密度、URL 深链与浏览器历史、自定义页面和 `useDesignReview()` 上下文。**项目的令牌、主题、字体、布局、组件、场景、示例数据、规范页面与缺项内容都由项目自己提供**，并保存在各自的仓库中。套件不提供评审状态、审批、评论或“已通过 / 已验证 / 一致”结论。

每个项目使用自己的开发期独立入口（独立 Vite 配置，不注册正式路由、菜单或生产包）运行自己的审查台。审查台之间不共享数据、ID、导航或审批状态，没有中心服务或跨项目注册表。

完整契约、接入示例、覆盖规则与限制见 [`packages/design-review/README.md`](packages/design-review/README.md)。仓库内的 [`apps/design-review-demo`](apps/design-review-demo/README.md) 是可直接运行的接入样例：其中的全部设计内容都是示例，不是共享设计系统。

```bash
pnpm dev:design-review
```

## 私有 npm 发布

1. 复制 `.npmrc.example` 为 `.npmrc`，填入私有 registry 与 token。
2. 确认 `publishConfig.access` 为 `restricted`。
3. 发布：

```bash
pnpm --filter @infra/vue publish
pnpm --filter @infra/design-review publish
```

## 从 GitHub Release 安装

`v*` tag 的 CI 会构建并打包两个包，Release 附件应包含：

- `infra-vue-<version>.tgz`
- `infra-design-review-<version>.tgz`（随下一次带本包的发布开始产出）

消费方按普通依赖安装并锁定版本：

```bash
pnpm add https://github.com/MyLoveou/infra-web/releases/download/vX.Y.Z/infra-vue-X.Y.Z.tgz
pnpm add https://github.com/MyLoveou/infra-web/releases/download/vX.Y.Z/infra-design-review-X.Y.Z.tgz
```

当前的 `v0.5.0` Release 只有 `infra-vue-0.5.0.tgz`；`@infra/design-review` 尚未发布新版本。包内 `files` 只包含 `dist`，Release tarball 自带构建产物与 CSS；`prepare` 用于从 Git 依赖安装时自动构建。

## 工程约定

- ESM-first、TypeScript strict、`sideEffects` 仅保留 CSS。
- 不写全局样式；组件样式使用 CSS 变量与 scoped style，按需引入 `style.css`。
- 审查台工具样式全部使用 `.dr-*` 前缀，由 `@infra/design-review/style.css` 显式引入；它只作用于审查台外壳，不定义业务项目的令牌或视觉。
- 浏览器 API 必须有 SSR / 非浏览器降级。
- 组件只负责交互与可访问性，不绑定具体路由、接口或字段。
- 新增通用能力放 `src/` 对应目录；只有依赖 Vue 的才放 `composables/` 或 `components/`。

## 当前基线

- 工具：HTTP / 鉴权刷新 / 错误映射 / storage / cookie / debounce / throttle / retry / timeout / query / 媒体 URL / 日期 / 数字 / 文件大小 / 剪贴板 / 下载 / 主题 CSS / `EnumLabelMap` / `canGoNext`。
- Composables：`useAsync`、`usePagedList`、`useListRouteQuery`、`useListReturnStash`、`useDebouncedRef`、`useClipboard`、`useToast`、`useSelection`、`useAutoRefresh`。
- 组件：`AppListShell`、`AppFormShell`、`AppPager`、`AppPagination`、`AppEmptyState`、`AppErrorState`、`AppReadonlyBanner`、`AppConfirmDialog`、`AppToastHost`、`AppImageUrlWithUpload`、`AppViewSwitch`、`AppMediaCard`。
- 指令：`vClickOutside`。
- `@infra/design-review`：`DesignReviewApp`、`DesignReviewPreview`、`DesignReviewGapList`、`useDesignReview`；catalog 结构校验、自动缺项与覆盖计算、完整度筛选；场景状态标签、列表密度、URL 深链、等比缩放与读数、慢放动效；28 条测试。

## 从 `资源管理器` 迁移

已复制并适配（未修改源项目引用）：

- 工具：`EnumLabelMap`、`canGoNext`、`mapHttpError`、媒体 URL 解析 / 缓存戳、主题应用工具。
- Composables：`useSelection`、`useAutoRefresh`。
- 组件：`AppViewSwitch`、`AppMediaCard`。

暂未迁移：`VirtualGrid`、图片/视频/音频播放器、依赖 Naive UI 的卡片与滚动布局组件。它们对 `@tanstack/vue-virtual`、`viewerjs`、`video.js`、`howler`、`naive-ui` 等有直接依赖，建议后续按需以可选 peer 形式加入。
