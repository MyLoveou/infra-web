# @infra/design-review

Design Review Kit：给业务项目提供**组件审查台基础设施**的二方包。

它只提供审查机制：目录数据契约、结构校验、自动缺项 / 完整度与覆盖计算、审查台外壳、预览宿主、主题 / 视口 / 减少动效控制、视图深链，以及项目自定义页面与上下文的接入点。**不包含任何项目的令牌、主题、字体、布局、组件、场景或示例数据，也不包含评审状态、审批、评论、审查轮次或审查结论。**

每个项目在自己的仓库里编写 catalog 与预览组件，用自己的开发入口运行独立审查台。不同项目的审查台不共享数据、ID、导航或审批状态，没有中心服务、注册表或跨项目聚合。

## 边界

属于本包：

- `DesignReviewCatalog` 类型与 `validateCatalog` / `summarizeCatalog` / `buildReviewModel` / `getComponentGaps` / `getScenarioGaps` / 筛选函数。
- `DesignReviewApp`：总览、应用场景、组件设计、覆盖与实现四个核心视图；搜索；按分类与完整度（有缺项 / 字段完整）过滤；场景与组件双向跳转；自定义页面；场景状态标签；列表密度；自动缺项与覆盖统计；等比缩放与每预览读数；正常 / 慢放 / 减少动效；URL 深链与浏览器历史。
- `DesignReviewPreview`：带主题、视口、动效与查看方式属性的内联预览容器；固定视口居中、`fit` 视口填满可用宽度、`scale` 等比缩小，并显示测量读数条。
- 主题 / 视口 / 减少动效适配器接口、给预览和自定义页面使用的 `useDesignReview()`，以及 `parseReviewLocation` / `serializeReviewLocation` 深链工具。
- 中性的审查工具界面样式（`@infra/design-review/style.css`）。

不属于本包：

- 任何具体设计体系内容。示例、主题、组件与场景全部由接入项目编写。
- 审查台之间的数据共享、中心服务、统一审批后台。
- 正式产品路由、菜单、权限、接口与业务状态。
- 评审状态、审批、评论、审查轮次 / 阶段、“已通过 / 已验证 / 一致”等结论或持久化工作流。catalog 只记录内容字段；结论由你在套件之外给出，再由人或 AI 修改目录与代码。
- Storybook、截图对比、视觉回归测试（当前均未包含）。

## 消费方式

与 `@infra/vue` 一样，本包随 `infra-web` 构建和发布：仓库打 `vX.Y.Z` tag 后，CI 将 `@infra/vue` 与 `@infra/design-review` 分别构建并打包，`.tgz` 作为 GitHub Release 附件发布。接入项目把它当普通依赖声明并锁定版本，不新增专用分发渠道。

```bash
# 下一次带本包的 Release 发布后，按实际版本替换 URL 中的版本号
pnpm add https://github.com/MyLoveou/infra-web/releases/download/vX.Y.Z/infra-design-review-X.Y.Z.tgz
```

`vue` 是 peer 依赖（`^3.4.0`）。入口与样式分别导入：

```ts
import { DesignReviewApp } from '@infra/design-review'
import '@infra/design-review/style.css'
```

> 当前开发状态：包已包含在 `infra-web` 的构建与 CI 打包中，但本次没有打新 tag 或发布新版本；`v0.5.0` Release 只有 `infra-vue-0.5.0.tgz`。

## 接入：独立开发入口

审查台是开发期工具，不注册进正式路由或菜单，也不进入生产构建。推荐在项目里使用独立 Vite 配置，只在该入口引入 catalog 与预览：

```text
your-app/
├─ package.json
├─ vite.design-review.config.ts
└─ design-review/
   ├─ index.html
   ├─ main.ts
   ├─ App.vue
   ├─ adapters.ts
   ├─ catalog.ts
   ├─ pages/          # 项目自己的设计基础、规范、实现映射页面
   └─ previews/       # 项目自己的预览与 fixture
```

```json
{
  "scripts": {
    "design-review": "vite --config vite.design-review.config.ts",
    "build:design-review": "vite build --config vite.design-review.config.ts"
  }
}
```

```ts
// vite.design-review.config.ts
import { fileURLToPath } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  root: fileURLToPath(new URL('./design-review', import.meta.url)),
  plugins: [vue()],
  server: { port: 5180 },
})
```

```ts
// design-review/main.ts
import { createApp, h } from 'vue'

import { DesignReviewApp } from '@infra/design-review'
import '@infra/design-review/style.css'

import { adapters } from './adapters'
import { catalog } from './catalog'
import './project-theme.css'

createApp({
  render: () => h(DesignReviewApp, { catalog, adapters }),
}).mount('#app')
```

也可以像 [示例应用](../../apps/design-review-demo/src/App.vue) 一样使用单文件组件。

隔离要求：

- 生产构建只使用正式 `index.html`，不引用 `design-review/` 下的任何文件。
- 不新增正式路由、侧栏或菜单项；正式组件不写 `if (designMode)` 分支。
- 审查台不依赖真实数据库、登录态或业务接口。预览用项目自己的组件 + fixture / 本地状态拼装；如需真实接口，由项目自行提供 mock adapter。
- 目录内容是项目仓库里的代码，随代码评审与版本一起演进，不写入生产数据；审查结论由你在套件之外给出，再由人或 AI 更新目录与代码。

## 目录数据

`DesignReviewCatalog` 由项目提供：

```ts
interface DesignReviewCatalog {
  project: { name: string; description?: string; version?: string }
  components: ComponentReviewEntry[]
  scenarios: ScenarioReviewEntry[]
  pages?: ReviewPage[] // 项目自定义页面，显示在“总览”之后
}
```

### 自动缺项与完整度

套件不记录“已通过 / 已验证 / 一致”等评审结论。它只检查 catalog 字段是否填写完整，并把缺项显示在总览、列表和覆盖视图中。**“字段完整”只表示该写的字段都写了，不代表设计通过、实现验证或代码与规范一致。**

组件检查的字段：`previews`、`anatomy`、`variants`、`states`、`specs`、`interactions`、`adaptations`、`edgeCases`、`contentGuidelines`、`usage.use` / `usage.avoid`、`implementation.paths`。缺一项就记一条缺项，例如“缺少预览”“缺少视觉规格”“缺少使用边界”“未登记落地位置”。

场景检查的字段：`previews`、`entry`、`steps`、`branches`、`exitPaths`、`componentIds`、`implementation.paths`。缺一项就记一条缺项，例如“缺少入口说明”“缺少主流程”“未关联组件”“未登记落地位置”。

`getComponentGaps(entry)` / `getScenarioGaps(entry)` 返回 `{ code, label }[]`；`summarizeCatalog(catalog)` 汇总组件 / 场景数、规范待补组件数、流程待补场景数、缺预览数、未登记落地位置数、未被场景使用的组件数与未关联组件的场景数。`buildReviewModel` 把 issues、summary 与索引一起返回。`filterComponents` / `filterScenarios` 的 `completeness` 过滤取 `all` / `gaps` / `complete`；`complete` 只等价于“没有缺项”。

### 组件条目

```ts
interface ComponentReviewEntry {
  id: string
  name: string
  category?: string
  summary?: string
  previews?: { id: string; title: string; description?: string; component: Component }[]
  variants?: string[]
  states?: string[]
  anatomy?: string[]
  specs?: string[]
  interactions?: string[]
  adaptations?: string[]
  edgeCases?: string[]
  contentGuidelines?: string[]
  usage?: { use?: string[]; avoid?: string[] }
  implementation?: { paths?: string[]; notes?: string }
}
```

详情页按固定分组展示：预览、变体与状态、结构与解剖、视觉规格、交互、适配、边界情况、内容规范、使用边界、落地位置、使用该组件的场景（由场景的 `componentIds` 反向派生）。

### 场景条目

```ts
interface ScenarioReviewEntry {
  id: string
  title: string
  summary?: string
  previews?: ReviewPreview[]
  entry?: string
  steps?: { title: string; description?: string }[]
  branches?: string[]
  exitPaths?: string[]
  componentIds?: string[] // 使用的组件；双向关联的源
  fidelity?: 'composition' | 'page' | 'full'
  implementation?: { paths?: string[]; notes?: string }
}
```

`fidelity` 在界面上显示为“组件编排 / 页面模板 / 完整流程”，用于标明预览的保真层级；审查台不强制预览必须达到哪一级。

**场景 → 组件**：场景详情里的“使用的组件”可点击进入组件详情。  
**组件 → 场景**：组件详情反向列出引用它的场景，可点击跳回。  
反向关系完全从 `scenario.componentIds` 派生，不需要在组件里登记第二份关系。

### 自定义页面

`pages` 用来承载项目的“设计基础 / 整体风格与布局 / 规范 / 实现映射”等非固定视图。导航顺序为：

总览 → 自定义页面（按 `pages` 顺序）→ 应用场景 → 组件设计 → 覆盖与实现。

页面是普通 Vue 组件，通过 `useDesignReview()` 读取当前主题、视口与减少动效，并可调用 `openComponent` / `openScenario` / `openView`。自定义页面不能使用保留 ID：`overview`、`scenarios`、`components`、`coverage`。

示例应用里的 [设计基础](../../apps/design-review-demo/src/pages/FoundationsPage.vue)、[动效拆解](../../apps/design-review-demo/src/pages/MotionPage.vue) 与 [实现映射](../../apps/design-review-demo/src/pages/MappingPage.vue) 展示了三种推荐用法：前者演示项目令牌与壳层规范，第二个演示可慢放的动效样张，后者从 catalog 派生缺项与落地位置表。

### 一个最小示例

```ts
import { DesignReviewApp } from '@infra/design-review'
import type { DesignReviewCatalog } from '@infra/design-review'

const catalog: DesignReviewCatalog = {
  project: { name: '我的项目' },
  components: [
    {
      id: 'button',
      name: '按钮',
      category: '基础控件',
      previews: [{ id: 'gallery', title: '变体与状态', component: ButtonGallery }],
      variants: ['主要', '次要', '危险'],
      specs: ['高度 34px，圆角 8px'],
      usage: { use: ['主要操作'], avoid: ['同一区域放两个主要按钮'] },
      implementation: { paths: ['src/components/Button.vue'] },
    },
  ],
  scenarios: [
    {
      id: 'image-library',
      title: '图片库浏览',
      previews: [{ id: 'default', title: '有内容', component: LibraryScene }],
      entry: '从侧栏进入图片库',
      steps: [{ title: '浏览网格' }, { title: '选中资源' }],
      componentIds: ['button'],
      fidelity: 'composition',
      implementation: { paths: ['src/views/Library.vue'] },
    },
  ],
  pages: [{ id: 'foundations', title: '设计基础', component: FoundationsPage }],
}
```

`preview.component` 是无 props 的 Vue 组件。需要 props 变体时，在项目内用 `defineComponent({ setup: () => () => h(Scene, { mode: 'empty' }) })` 包装；示例应用对“加载中 / 空库 / 失败”等状态即采用此方式。

### 校验

`validateCatalog` / `buildReviewModel` 会检查：

- 组件 ID、场景 ID、自定义页面 ID 重复；
- 同一条目内预览 ID 重复；
- 自定义页面使用保留 ID；
- 场景引用了不存在的组件。

这些是结构错误；缺少预览、规范字段或落地位置属于“缺项”，显示在总览与覆盖视图中，不算目录错误。问题会显示在“覆盖与实现”的“目录校验”中；存在问题时总览页顶部也会提示。

## 适配器与预览契约

```ts
interface DesignReviewAdapters {
  themes?: { id: string; label: string; mode: 'light' | 'dark' }[]
  defaultTheme?: string
  onThemeChange?: (theme: { id: string; label: string; mode: 'light' | 'dark' }) => void
  viewports?: { id: string; label: string; width: number; fit?: boolean; hint?: string }[]
  defaultViewport?: string
  onViewportChange?: (viewport: { id: string; label: string; width: number; fit?: boolean; hint?: string }) => void
  initialReducedMotion?: boolean
  onReducedMotionChange?: (reduced: boolean) => void
}
```

- 未提供 `themes` 时不显示主题下拉；主题只用于预览与审查台配色。`onThemeChange` 在初始化与每次切换时调用，项目可在这里同步自己的真实主题入口。
- 未提供 `viewports` 时默认 `宽屏 1440` / `窄屏 390` / `适应容器`；`onViewportChange` 同样在初始化与切换时调用。
- 视口项可带 `fit: true`，此时忽略 `width`，预览容器填满可用宽度；`fit` 视口的 `width` 约定为 `0`。固定宽度视口小于可用宽度时居中显示。
- 视口项可带 `hint`（项目自己的上下文说明，例如“≤960px 信息栏变为覆盖层”）；它会显示在预览读数条里，套件不内置任何项目断点说明。
- `onReducedMotionChange` 在初始化与切换时调用。
- 顶部“动效”选择有正常 1× / 慢放 2× / 减少动态效果三种模式。`initialReducedMotion` 为 `true` 时初始模式为“减少动态效果”，否则为“正常 1×”；套件不会自动读取操作系统的 `prefers-reduced-motion`，需要时由项目读取系统偏好后传入初值。只有“减少动态效果”这一维度会触发 `onReducedMotionChange`；慢放是审查用倍率。
- 示例适配器见 [adapters.ts](../../apps/design-review-demo/src/adapters.ts)。

### 预览容器

每个预览由 `DesignReviewPreview` 渲染在一个**内联容器**中，而不是 iframe。容器会设置：

- `data-review-theme="<theme.id>"`；
- `data-review-color-scheme="light" | "dark"`；
- `data-review-motion="normal" | "slow" | "reduce"` 与 `data-review-reduced-motion="true" | "false"`；
- `data-review-viewport="<viewport.id>"`、`data-review-fit="true" | "false"` 与 `data-review-zoom="actual" | "scale"`；
- `--review-motion-scale`（正常 `1`、慢放 `2`、减少 `0.01`）；
- `style="width: <viewport.width>px"`（固定视口）或 `width: 100%`（`fit` 视口），以及 `container-type: inline-size`。

### 查看方式、等比缩放与读数

- **原始大小 / 等比缩放**：顶部“查看”在 `actual` 与 `scale` 之间切换，默认 `scale`。`scale` 保持设计宽度与容器查询不变，只在可用宽度不足时用 `transform: scale()` 缩小查看，不放大、不触发重排；`actual` 保持原始尺寸，超出时可横向滚动。`fit` 视口本身按可用宽度重排，此时“查看”控件禁用，读数显示“重排”。
- **读数条**：每个预览底部显示 `设计` 宽、`可用` 宽、`显示` 宽、`缩放` 比例、`主题`、`动效` 模式，以及当前查看方式的说明与视口的 `hint`。读数来自实际测量（`ResizeObserver` + 窗口 resize），不是写死的值。
- `computePreviewScale({ availableWidth, viewport, zoom })` 是导出的纯函数；套件内部用它计算 `scale = min(1, 可用宽度 / 设计宽度)`，可用宽度未知时返回 `1`。
- 项目要显示“主内容宽 / 可见主区”等业务指标时，可以在自己的预览组件或自定义页面里测量并展示；套件只提供通用的预览容器测量，不内置项目布局概念。

因此：

- 预览样式应基于这些属性或 CSS 容器查询（`@container`）编写，而不是依赖浏览器窗口宽度。示例的壳层折叠全部由容器查询驱动。
- 使用 `window.matchMedia(...)`、`window.innerWidth`、`vw` 或直接监听窗口尺寸的组件，**不会**因为顶部视口下拉自动切换。需要为预览提供基于容器查询的样式，或在外层包一个由 `useDesignReview()` 驱动的预览适配层。
- 动效模式不会修改操作系统的 `prefers-reduced-motion`。项目样式应响应 `[data-review-reduced-motion='true']` 停止动效，并让有时长的过渡 / 循环动画乘以 `var(--review-motion-scale, 1)`；使用 WAAPI 或 JS 时长时，读取 `useDesignReview().motionScale` 或 `motionMode` 即可。示例 demo 的样式与“动效拆解”页按此实现。
- 预览组件运行在审查台同一个页面与 JS 环境中，没有样式或脚本沙箱。请把预览样式限制在自己的作用域内，避免全局重置；真实 `Teleport` 到 `body` 的弹窗、下拉、Toast 会脱离预览容器，需要提供容器挂载点或预览专用包装。
- 审查台不会接管预览内部的事件、焦点或键盘。需要打开业务弹窗的预览请自行处理焦点与 Esc；示例中的确认弹窗已实现初始焦点（落在“取消”）、Esc 取消、Tab 循环与关闭后的焦点归还，设置弹窗为常驻预览，不含焦点管理。

### 在预览里调用审查台导航

预览组件和自定义页面都可以调用 `useDesignReview()`；因此在场景预览中给某个真实组件加“查看规范”的入口时，可直接调用 `openComponent('button')`。这不会修改项目路由，只切换审查台内部视图，并按下方 URL 规则更新 hash。

`useDesignReview()` 返回：

```ts
{
  theme: ComputedRef<ReviewThemeOption | null>
  themes: ComputedRef<ReviewThemeOption[]>
  viewport: ComputedRef<ReviewViewport>
  viewports: ComputedRef<ReviewViewport[]>
  zoom: Ref<ReviewZoom>
  motionMode: Ref<ReviewMotionMode>
  motionScale: ComputedRef<number>
  reducedMotion: ComputedRef<boolean>
  openComponent: (id: string) => void
  openScenario: (id: string) => void
  openView: (view: 'overview' | 'scenarios' | 'components' | 'coverage') => void
}
```

在 `DesignReviewApp` 之外调用会抛错。

## URL 深链与历史

`DesignReviewApp` 默认把视图、选中条目与预览 / 列表上下文写入 URL hash（`syncLocation` 默认 `true`），不依赖 `vue-router`，也不改宿主路径。可以直接把链接发给别人，或刷新后回到同一位置：

- `#/overview`
- `#/coverage`
- `#/components`、`#/components/demo-button`
- `#/scenarios`、`#/scenarios/image-library`
- `#/page/foundations`
- 查询参数：`theme=dark`、`viewport=phone`、`zoom=actual|scale`、`motion=reduce|slow|full`、`density=compact|comfortable`

行为：

- 进入页面时解析 hash；之后视图 / 条目跳转用 `history.pushState`，主题、视口、查看方式、动效与列表密度变化用 `replaceState`，修改这些控件不会堆出一串历史记录。
- 监听 `popstate` 与 `hashchange`：浏览器前进、后退，或手动修改地址栏 hash，都会恢复对应视图与上下文。
- 首次加载没有 hash 时不主动写入；发生第一次导航或控件调整后写入完整状态。缺省参数按适配器的默认主题 / 视口、等比缩放、默认动效（若初始减少动效则为 `reduce`）与舒适密度处理。
- 未知路径回退到总览；不存在的组件、场景或自定义页面 ID 会显示对应的“没有找到”空态。
- URL 中无法匹配当前 `themes` / `viewports` 的 ID 会被忽略并回退默认值。

如果宿主页面本身占用 hash，或不想让审查台修改地址，传入 `:sync-location="false"`；此时所有状态只保存在内存里。也可以只使用工具函数生成或解析链接：

```ts
import { parseReviewLocation, serializeReviewLocation } from '@infra/design-review'

const hash = serializeReviewLocation({
  route: { view: 'components', componentId: 'button' },
  themeId: 'dark',
  viewportId: 'fit',
  zoom: 'scale',
  motionMode: 'reduce',
  density: 'compact',
})
// #/components/button?theme=dark&viewport=fit&zoom=scale&motion=reduce&density=compact

const parsed = parseReviewLocation(hash)
```

`DesignReviewAppProps.syncLocation?: boolean`（默认 `true`）。URL 只记录视图、选中条目、主题、视口、查看方式、动效模式与列表密度；搜索 / 筛选条件、当前状态标签与“展开全部状态”不写入 URL。

## 视图与覆盖规则

- **总览**：应用场景数、组件数、组件规范待补、场景流程待补、缺少预览、未登记落地位置；合计指标在混合类型时给出“组件 N · 场景 M”拆分。下方列出“内容与流程待补”（显示具体缺项）和“未登记落地位置”两组条目。
- **应用场景**：搜索（标题、ID、摘要）与完整度过滤（全部 / 有缺项 / 字段完整）；详情先展示入口、横向主流程、关键分支、退出路径与使用的组件，再用状态标签切换预览；可以点“展开全部状态”并排核对。落地位置在预览之后。
- **组件设计**：搜索（名称、ID、分类、摘要）、完整度过滤与分类过滤；详情展示预览、变体、状态、各规范分组、使用边界、落地位置与使用它的场景。
- **列表密度**：组件与场景列表共用顶部的“列表”选择（舒适 / 紧凑）。紧凑模式压缩行高、字号与摘要行数，不改变单条目的字段结构；选择会跨视图保留并写入 URL。
- **覆盖与实现**：目录校验，以及以下六类由 catalog 字段与引用自动推导的视图，每项都可跳转；分组标题同时显示总数与“组件 / 场景”拆分：

| 分组 | 条件 |
|---|---|
| 缺少预览 | 组件或场景没有提供预览组件 |
| 组件规范待补 | 组件缺少结构、变体、状态、规格、交互、适配、边界、内容规范或使用边界中任意字段 |
| 场景流程待补 | 场景缺少入口、主流程、关键分支或退出路径中任意字段 |
| 未登记落地位置 | 条目没有填写 `implementation.paths` |
| 未被场景使用的组件 | 没有任何场景的 `componentIds` 包含该组件 |
| 未关联组件的场景 | 场景引用的 ID 没有解析到任何组件（或未填写） |

“覆盖”是实时从 catalog 计算的，只读，不包含额外存储，也不会回写项目文件。这里的“待补 / 完整”都是字段层面的检查，不代表设计已通过、实现已验证或代码与规范一致。

## 只读、完整度与结论

套件只读：不提供状态字段、“通过 / 需修改”操作、评论、审查轮次 / 阶段或审批存储，也不判断设计通过、实现验证与一致性。它只检查 catalog 字段是否齐全，并展示内容。

- 你查看总览、场景、组件与覆盖，形成结论。
- 你把结论直接告诉 AI 或其他人；他们修改代码与 catalog。
- “字段完整”只表示条目该写的字段都填了；它不能替代设计评审、测试、视觉验收或一致性判断。
- 如果以后确实需要跟踪批准或推广准入，建议用 PR、issue、发布清单或项目自有工具；不要再让 catalog 背一套静态状态。

## 导出

```ts
import {
  DesignReviewApp,
  DesignReviewPreview,
  DesignReviewGapList,
  useDesignReview,
  DESIGN_REVIEW_CONTEXT,
  buildReviewModel,
  filterComponents,
  filterScenarios,
  summarizeCatalog,
  validateCatalog,
  getComponentGaps,
  getScenarioGaps,
  isComponentDocGap,
  isScenarioFlowGap,
  completenessFilterLabels,
  fidelityLabels,
  DEFAULT_VIEWPORTS,
  RESERVED_PAGE_IDS,
  parseReviewLocation,
  serializeReviewLocation,
  computePreviewScale,
} from '@infra/design-review'
```

类型（`DesignReviewCatalog`、`ComponentReviewEntry`、`ScenarioReviewEntry`、`ReviewGap`、`ReviewGapCode`、`CompletenessFilter`、`ReviewSummary`、`DesignReviewAdapters`、`DesignReviewAppProps`、`ReviewListDensity`、`ReviewZoom`、`ReviewMotionMode`、`ReviewLocationState`、`ReviewRoute` 等）从同一入口导出。`DesignReviewPreview` 可在自定义页面中复用，用来展示项目壳层或组件；`DesignReviewGapList` 可复用在项目自己的实现映射或待补清单页面。

## 当前限制

- URL 采用 hash；宿主页面自身占用 hash 时，设 `syncLocation: false`。搜索 / 筛选条件、当前状态标签与“展开全部状态”不在 URL 中。
- 没有截图、像素对比或视觉回归；预览只验证真实组件在当前运行时的呈现。
- 预览是同一页面的内联容器，不是 iframe，也不是独立运行时；对 `window` / `matchMedia` / `Teleport` / 全局样式的依赖需要项目自行适配。
- 目录只是静态数据：完整度只检查 catalog 字段是否非空，不判断内容质量，也不判断设计是否通过、实现是否验证、代码与规范是否一致；不校验 `implementation.paths` 是否真实存在或与组件对应。
- 映射粒度是组件 / 场景条目；`specs` 等规范字段是说明文字，套件不提供逐条规范到代码的映射。示例的“实现映射”页按条目汇总并指向实现文件。
- 不提供目录编辑、拖拽排序或导出报告。
- 等比缩放用 `transform` 缩小预览，实际布局、容器查询和命中区域按设计宽度处理；它不能替代真实窄视口 / `fit` 视口下的重排验收。项目没有接入 `--review-motion-scale` 或 `motionScale` 的动画不会随慢放变化。

## 开发与示例

在 `infra-web` 根目录：

```bash
pnpm install
pnpm --filter @infra/design-review typecheck
pnpm --filter @infra/design-review test
pnpm --filter @infra/design-review build   # 产出 dist/index.js、类型与 dist/infra-design-review.css
pnpm dev:design-review                     # 先构建本包再启动示例审查台，http://localhost:5176
```

示例应用 [apps/design-review-demo](../../apps/design-review-demo) 是一个 private、仅开发的接入样例：所有令牌、组件、场景与示例缺口都是**示例内容**，用来演示套件能力，不是共享设计系统，也不应被其他项目当作默认视觉。它包含 10 个组件、6 个场景与 3 个自定义页面，故意留下缺少预览、组件规范缺项、场景流程缺项、未登记落地位置、未被场景使用与未关联组件等情况，用来展示自动缺项与覆盖；没有评审状态或结论字段。说明见 [示例 README](../../apps/design-review-demo/README.md)。

示例通过 workspace 依赖消费本包的 `dist` 产物，并显式导入 `@infra/design-review/style.css`；它的类型检查与构建因此同时验证发布形态的导出。修改本包源码后需要重新构建再看示例（`pnpm dev:design-review` 会先构建一次）。

## 发布

与 `infra-web` 其他包一致：更新版本 → 提交 → 打 `vX.Y.Z` tag。CI 会构建 `@infra/vue` 与 `@infra/design-review`，并分别 `pnpm pack` 到 `dist/`，Release 附件应包含 `infra-vue-<version>.tgz` 与 `infra-design-review-<version>.tgz`。本包带 `prepare`，安装 Git 依赖时会自动构建；`files` 只包含 `dist`。

发版前同时递增根 `package.json`、`@infra/vue` 与本包的版本，使之与新 tag 一致；CI 不校验版本号与 tag 是否匹配。当前 `v0.5.0` 已发布且只包含 `infra-vue-0.5.0.tgz`，本包尚未发布。
