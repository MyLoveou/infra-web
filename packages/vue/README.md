# @infra/vue

Vue 3 通用方法、composables 与组件。只提供机制，不绑定业务接口、路由或字段。

## 分层

```
src/
├─ core/                 与 Vue 无关的通用能力
│  ├─ http/              fetch 客户端 / 鉴权 / 错误映射
│  ├─ storage/           storage / cookie
│  ├─ async/             debounce / throttle / retry / timeout
│  ├─ url/               query / 媒体 URL
│  ├─ format/            日期 / 数字 / 文件大小
│  ├─ dom/               剪贴板 / 下载 / 运行时判断
│  ├─ theme/             主题 CSS 应用
│  └─ utils/             EnumLabelMap / canGoNext
├─ composables/
│  ├─ data/              useAsync / usePagedList / useSelection / useAutoRefresh
│  ├─ ui/                useClipboard / useDebouncedRef / useToast
│  └─ router/            useListRouteQuery
├─ components/
│  ├─ layout/            AppListShell / AppFormShell / AppReadonlyBanner
│  ├─ feedback/          AppEmptyState / AppErrorState / AppConfirmDialog / AppToastHost
│  ├─ data/              AppPager / AppPagination / AppMediaCard
│  ├─ form/              AppImageUrlWithUpload
│  └─ navigation/        AppViewSwitch
├─ directives/           vClickOutside
├─ index.ts              公共出口
└─ plugin.ts             全局组件注册
```

## 约定

- 依赖方向：`components → composables → core`，不得反向依赖。
- `core` 不引入 Vue；`composables` 可以依赖 `core`；组件可以依赖两者。
- 文件顶部用一段注释说明“这个文件负责什么”；导出 API 用 JSDoc 描述参数与行为。
- 组件只负责交互与可访问性；上传、请求、鉴权刷新通过 props / 配置注入。
- 样式使用 CSS 变量 + scoped style，不写全局样式。

## 使用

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
