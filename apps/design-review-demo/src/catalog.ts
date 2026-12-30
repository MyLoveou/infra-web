import { defineComponent, h } from 'vue'
import type { Component } from 'vue'
import type {
  ComponentReviewEntry,
  ConsistencyStatus,
  DesignReviewCatalog,
  DesignStatus,
  ImplementationStatus,
  ReviewState,
  ScenarioReviewEntry,
} from '@infra/design-review'

import FoundationsPage from './pages/FoundationsPage.vue'
import MappingPage from './pages/MappingPage.vue'
import MotionPage from './pages/MotionPage.vue'
import BatchBarGallery from './previews/BatchBarGallery.vue'
import ButtonGallery from './previews/ButtonGallery.vue'
import DialogGallery from './previews/DialogGallery.vue'
import FilterBarGallery from './previews/FilterBarGallery.vue'
import InfoPanelGallery from './previews/InfoPanelGallery.vue'
import InputGallery from './previews/InputGallery.vue'
import MediaCardGallery from './previews/MediaCardGallery.vue'
import ShellGallery from './previews/ShellGallery.vue'
import SwitchGallery from './previews/SwitchGallery.vue'
import ToastGallery from './previews/ToastGallery.vue'
import LibraryScene from './scenes/LibraryScene.vue'
import LibraryStateScene from './scenes/LibraryStateScene.vue'
import LockedScene from './scenes/LockedScene.vue'
import RestrictedScene from './scenes/RestrictedScene.vue'
import SearchScene from './scenes/SearchScene.vue'
import SelectionScene from './scenes/SelectionScene.vue'
import SettingsScene from './scenes/SettingsScene.vue'

const SAMPLE_NOTE = '示例实现，仅用于演示审查台；真实项目应指向自己的组件与页面。'
const PREVIEW_PREFIX = 'apps/design-review-demo/src/'

function state(
  design: DesignStatus,
  implementation: ImplementationStatus,
  consistency: ConsistencyStatus,
): ReviewState {
  return { design, implementation, consistency }
}

function impl(path: string, notes = SAMPLE_NOTE): { paths: string[]; notes: string } {
  return { paths: [`${PREVIEW_PREFIX}${path}`], notes }
}

function preview(
  id: string,
  title: string,
  description: string,
  component: Component,
): { id: string; title: string; description: string; component: Component } {
  return { id, title, description, component }
}

/**
 * 把带 props 的场景包装成无 props 的预览组件，供 catalog 直接引用。
 * 真实项目通常把每个状态拆成独立页面或使用自己的 fixture 包装器。
 */
function sceneVariant(component: Component, props: Record<string, unknown>): Component {
  return defineComponent({
    name: 'DemoSceneVariant',
    setup: () => () => h(component, props),
  })
}

const components: ComponentReviewEntry[] = [
  {
    id: 'demo-shell',
    name: '应用壳层',
    category: '布局与壳层',
    summary: '顶部栏、侧栏、主区、信息栏与底部批量条组成的示例工作区外壳。',
    status: state('approved', 'verified', 'consistent'),
    previews: [
      preview(
        'three-column',
        '三栏壳层',
        '顶部栏 + 侧栏 + 主区 + 信息栏；容器变窄时侧栏隐藏、信息栏下移。',
        ShellGallery,
      ),
    ],
    variants: ['宽屏三栏（侧栏 + 主区 + 信息栏）', '窄屏单列（侧栏隐藏、信息栏下移）', '带底部批量条'],
    states: ['有内容', '加载中', '空库', '加载失败', '权限受限'],
    anatomy: [
      '顶部栏：品牌、资源类型切换与“示例”标记',
      '侧栏：工作区导航（资源库 / 合集 / 搜索 / 回收站）',
      '主区：页面标题与内容',
      '信息栏：选中资源的详情、关联与 AI 页签',
      '底部批量条：仅在多选时出现',
    ],
    specs: [
      '宽屏：侧栏 168px + 主区自适应 + 信息栏 282px',
      '≤ 1000px 容器：信息栏收窄到 240px',
      '≤ 800px 容器：侧栏隐藏，信息栏移动到主区下方',
      '≤ 560px 容器：内容间距收紧，卡片降为两列',
      '折叠由容器查询驱动，不依赖浏览器窗口宽度',
    ],
    interactions: [
      '顶部与侧栏导航使用按钮语义与 aria-current',
      '点击卡片在同一主区内切换信息栏内容',
      '多选后底部批量条出现；取消选择后消失',
    ],
    adaptations: [
      '1440px：三栏并排',
      '834px：信息栏收窄，仍与主区并排',
      '390px：顶部栏保留，侧栏隐藏，信息栏下移到主区之后',
    ],
    edgeCases: [
      '窄容器下顶部导航横向滚动，不挤压品牌',
      '长标题在卡片与信息栏内换行',
      '加载失败时保留壳层与导航，仅替换主区内容',
      '权限受限时禁用操作并说明原因',
    ],
    contentGuidelines: [
      '壳层只负责区域与层级，不写业务文案',
      '页面标题使用名词短语，例如“图片”而不是“欢迎来到图片库”',
      '状态说明写原因与下一步，不写“出错了”',
    ],
    usage: {
      use: ['需要统一顶部导航、侧栏与信息栏的页面', '展示选中资源详情并保持主内容可见'],
      avoid: ['用壳层承载与当前资源无关的营销内容', '在多个页面各自复制一套顶部栏'],
    },
    implementation: impl('previews/DemoShell.vue'),
  },
  {
    id: 'demo-button',
    name: '按钮',
    category: '基础控件',
    summary: '用于触发主要操作、次要操作、轻量跳转与危险确认。',
    status: state('approved', 'verified', 'consistent'),
    previews: [
      preview(
        'variants-and-states',
        '变体与状态',
        '四种变体、两种尺寸、加载与禁用；悬停、聚焦与按下可直接体验。',
        ButtonGallery,
      ),
    ],
    variants: ['主要按钮', '次按钮', '文字按钮', '危险按钮', '默认尺寸', '小尺寸'],
    states: ['默认', '悬停', '聚焦', '按下', '禁用', '加载中'],
    anatomy: [
      '容器：圆角 7px，最小高度 34px / 28px',
      '文字：13px / 12px，字重 600',
      '加载指示：13px 旋转环，跟随文字前景色',
      '危险操作使用独立语义色，不靠纯红文字表达',
    ],
    specs: [
      '高度：默认 34px，小尺寸 28px',
      '水平内边距：14px / 10px',
      '圆角：--demo-radius-sm（7px）',
      '过渡：背景与描边 160ms，按下位移 120ms',
      '聚焦环：2px 外描边，偏移 2px',
    ],
    interactions: [
      'Enter / Space 触发；禁用时移除点击并降低透明度',
      '加载中设置 aria-busy 并阻止重复提交',
      '悬停与按下由指针触发，键盘聚焦使用 focus-visible',
    ],
    adaptations: [
      '窄容器下允许换行，按钮不溢出卡片',
      '长文案居中换行，不截断动作名称',
      '同一行按钮在窄屏自动折行，主操作保持在前',
    ],
    edgeCases: [
      '长中文与英文混排时换行，不横向滚动',
      '加载中按钮保留原宽度，避免布局跳动',
      '危险操作在确认弹窗中必须写明后果',
    ],
    contentGuidelines: [
      '以动词开头，2–6 个汉字，例如“上传资源”',
      '危险操作写清对象与后果，例如“移入回收站”',
      '加载中显示进行中的动作，不写“请稍候”',
    ],
    usage: {
      use: ['页面主操作与弹窗底部操作', '批量条中的危险操作与取消选择'],
      avoid: [
        '同一区域放两个主要按钮',
        '用危险按钮表达普通删除草稿等可恢复的低风险动作',
        '用按钮实现纯装饰的标签',
      ],
    },
    implementation: impl('previews/DemoButton.vue'),
  },
  {
    id: 'demo-input',
    name: '输入框',
    category: '基础控件',
    summary: '单行文本输入，覆盖标签、提示、错误与禁用状态。',
    status: state('approved', 'implemented', 'unverified'),
    previews: [
      preview(
        'states',
        '状态',
        '清空“资源库名称”查看错误态；禁用项与搜索输入同屏展示。',
        InputGallery,
      ),
    ],
    variants: ['带标签', '带提示', '带错误', '禁用', '搜索输入'],
    states: ['默认', '悬停', '聚焦', '错误', '禁用'],
    anatomy: [
      '标签：位于输入框上方，使用 for 关联',
      '输入框：34px 高，圆角 7px',
      '辅助文字：提示或错误二选一',
      '错误文字使用 role=alert，并通过 aria-describedby 关联输入框',
    ],
    specs: [
      '高度 34px，水平内边距 10px',
      '默认描边 --demo-border-strong；聚焦描边 --demo-primary + 3px 聚焦环',
      '错误态描边 --demo-danger，错误文字 11px',
      '背景与描边过渡 160ms',
    ],
    interactions: [
      '输入即时更新 v-model；Enter 是否提交由外层表单决定',
      '错误出现后保留输入内容，不清空',
      '禁用输入不进入 Tab 顺序',
    ],
    adaptations: [
      '标签与输入框在窄容器中占满宽度',
      '长标签换行，不截断',
      '错误与提示都位于输入框下方，不挤压相邻字段',
    ],
    edgeCases: [
      '错误与提示互斥：有错误时不显示提示',
      '长文本横向滚动，不撑破容器',
      '密码输入只改变显示，不影响值',
    ],
    contentGuidelines: [
      '标签写字段名称，占位符给示例，不用占位符替代标签',
      '错误写“原因 + 下一步”，例如“名称不能为空”',
      '提示保持一行，详细规则放帮助链接',
    ],
    usage: {
      use: ['设置、导入与编辑表单中的单行字段', '搜索框与口令输入'],
      avoid: ['多行文本使用文本域', '把错误信息只放在输入框的 tooltip 中', '用占位符承载校验规则'],
    },
    implementation: impl('previews/DemoInput.vue'),
  },
  {
    id: 'demo-switch',
    name: '开关',
    category: '基础控件',
    summary: '用于立即生效的二元设置，状态变化不需要额外提交。',
    status: state('approved', 'verified', 'consistent'),
    previews: [
      preview(
        'states',
        '开启、关闭与禁用',
        '使用原生复选框语义；空格键或点击标签均可切换，禁用项不可聚焦。',
        SwitchGallery,
      ),
    ],
    variants: ['关闭', '开启', '禁用', '带说明'],
    states: ['默认', '悬停', '聚焦', '禁用', '选中'],
    anatomy: ['轨道：38 × 22px 胶囊', '滑块：16px 圆形，位于左侧 / 右侧', '文字：标签 + 可选说明', '原生复选框提供语义与键盘操作'],
    specs: [
      '轨道 38 × 22px，圆角 999px',
      '滑块 16px，位移 16px，过渡 180ms',
      '开启使用 --demo-primary；禁用整体透明度 45%',
      '聚焦环应用于轨道，不依赖颜色单独表达状态',
    ],
    interactions: [
      '空格键切换；点击标签文字也可切换',
      '纯本地状态，不与审查台主题强制绑定',
      '禁用项不可聚焦、不可切换',
    ],
    adaptations: [
      '长标签在窄容器中换行，轨道不缩放',
      '说明文字 11px，位于标签下方',
      '在设置弹窗中纵向排列，行间距 10px',
    ],
    edgeCases: [
      '需要保存后才生效的设置不适合单独使用开关',
      '涉及破坏性操作时必须配合确认',
      '切换后应有可见结果或保存反馈',
    ],
    contentGuidelines: [
      '标签写正向状态，例如“启动时恢复上次会话”',
      '说明解释开启后的结果，不复述标签',
      '禁用时在说明中写出原因',
    ],
    usage: {
      use: ['设置页中可立即预览的偏好项', '筛选或列表中的显示开关'],
      avoid: ['需要点击“保存”才生效的复杂设置', '不可逆删除操作的直接开关', '把互斥的多个选项逐个做成开关'],
    },
    implementation: impl('previews/DemoSwitch.vue'),
  },
  {
    id: 'demo-filter-bar',
    name: '筛选条',
    category: '复合组件',
    summary: '搜索、排序与分类组合的筛选条，条件变化时实时给出结果计数。',
    status: state('in-review', 'implemented', 'drifted'),
    previews: [
      preview(
        'gallery',
        '搜索、排序与分类',
        '输入、切换分类与排序均实时生效；把条件清空可看到重置按钮回到禁用。',
        FilterBarGallery,
      ),
    ],
    variants: ['默认', '已激活条件', '无匹配', '重置'],
    states: ['默认', '激活', '聚焦', '无匹配', '空条件'],
    anatomy: [
      '搜索输入：占据剩余宽度的主条件',
      '排序下拉：最近添加 / 名称 / 文件大小',
      '分类标签：单选 chip 组',
      '重置按钮：仅在有激活条件时可用',
    ],
    specs: [
      '控件高度 34px，间距 10px，内边距 12px 14px',
      '圆角 --demo-radius（10px），描边 --demo-border',
      '窄容器（≤ 640px）纵向堆叠；分类标签换行',
      '激活分类使用主色浅底 + 主色描边',
    ],
    interactions: [
      '输入关键词即时筛选，不触发页面刷新',
      '分类点击切换单选；排序改变后立即重排',
      '“重置”恢复默认条件，同时清除关键词',
      '表单 Enter 被阻止，避免刷新预览容器',
    ],
    adaptations: [
      '窄容器下搜索框占满一行，排序与分类依次堆叠',
      '长分类名换行，不横向滚动',
      '结果计数放在筛选条下方，随条件更新',
    ],
    edgeCases: [
      '无匹配时保留条件并显示清除入口',
      '关键词只含空格时视为空条件',
      '重复点击当前分类仍保持选中',
    ],
    contentGuidelines: [
      '占位符列出可搜索的字段',
      '结果计数使用“显示 n / m 项”',
      '无匹配文案给出调整建议，不只说“无结果”',
    ],
    usage: {
      use: ['资源列表需要同时按多个维度收窄时', '搜索场景与图片库工具栏'],
      avoid: ['条件少于两个时做成整条筛选栏', '把筛选条件藏在弹窗里而页面无反馈', '用下拉替代只有一个选项的排序'],
    },
    implementation: {
      paths: [`${PREVIEW_PREFIX}previews/DemoFilterBar.vue`],
      notes: '示例中筛选条已存在，但设计仍在评审，因此一致性记为“漂移”；真实项目应先通过评审再落地。',
    },
  },
  {
    id: 'demo-media-card',
    name: '资源卡片',
    category: '复合组件',
    summary: '带有封面、标题、元数据与选中态的资源卡片，是图片库与合集的基本单元。',
    status: state('approved', 'implemented', 'drifted'),
    previews: [
      preview(
        'gallery',
        '网格、选中与无封面',
        '点击卡片切换选中态；长标题与无封面占位保持相同高度。',
        MediaCardGallery,
      ),
    ],
    variants: ['默认', '选中', '无封面', '长标题', '带角标'],
    states: ['默认', '悬停', '聚焦', '选中'],
    anatomy: [
      '封面：4:3 比例，左上角可放角标',
      '选中标记：封面右上角圆形对勾',
      '内容区：标题 + 一行元数据',
      '整卡为按钮语义，aria-pressed 表达选中',
    ],
    specs: [
      '封面比例 4:3，卡片圆角 10px',
      '卡片描边 --demo-border；选中为主色描边 + 外环',
      '网格最小列宽 150px，间距 12px；窄容器降为两列',
      '悬停上移 1px 并使用 --demo-shadow',
    ],
    interactions: [
      '点击整卡切换选中态，可多选或单选由场景决定',
      '键盘聚焦使用 focus-visible 外描边',
      '封面上的角标与选中标记不拦截点击',
    ],
    adaptations: [
      '窄容器固定两列，间距降为 8px',
      '标题允许换行，不截断为省略号',
      '无封面显示占位块，保持与有封面卡片相同高度',
    ],
    edgeCases: [
      '长中文标题与英文单词混排时换行',
      '缺失元数据时只显示标题，不显示空白分隔符',
      '无封面卡片仍可选中，并应显示选中对勾',
    ],
    contentGuidelines: [
      '标题使用资源名称，不加“图片：”前缀',
      '元数据保持“类型 · 大小”的顺序',
      '角标只放一个，过长的角标改为文字说明',
    ],
    usage: {
      use: ['图片库、合集与搜索结果中的资源单元', '需要同时展示封面与最少元数据时'],
      avoid: ['用卡片承载整页设置表单', '在卡片内放超过两个操作按钮', '把标题当说明文字写成多句'],
    },
    implementation: {
      paths: [`${PREVIEW_PREFIX}previews/DemoMediaCard.vue`],
      notes: '示例的选中态在无封面卡片上缺少对勾标记，按规范记为“漂移”。',
    },
  },
  {
    id: 'demo-info-panel',
    name: '信息栏',
    category: '复合组件',
    summary: '展示选中资源详情、关联与 AI 标签的信息栏，随选中对象更新。',
    status: state('changes-requested', 'in-progress', 'unverified'),
    previews: [
      preview(
        'tabs',
        '详情 / 关联 / AI',
        '切换页签查看内容分层；在图片库场景中，它会随选中卡片更新。',
        InfoPanelGallery,
      ),
    ],
    variants: ['详情页签', '关联页签', 'AI 页签', '未选择空态'],
    states: ['有内容', '未选择', '长值', '多标签'],
    anatomy: [
      '头部：类型标签 + 资源标题',
      '页签：详情 / 关联 / AI',
      '内容区：元信息行、描述与标签',
      '空态：未选择资源时显示引导文案',
    ],
    specs: [
      '信息栏宽 282px，容器 ≤ 1000px 时收窄到 240px',
      '页签使用 2px 下划线表达选中',
      '元信息行标签左对齐、值右对齐，间距 12px',
      '窄容器下信息栏移到主区下方，宽度 100%',
    ],
    interactions: [
      '点击页签切换内容，不改变主区选中项',
      '选中卡片变化时内容替换；取消选择回到空态',
      '页签使用 tablist / tab / aria-selected',
    ],
    adaptations: [
      '窄容器下从侧栏底部展开为整宽区块',
      '长值换行，不撑破信息栏',
      '多标签自动换行，超过两行后折叠（待实现）',
    ],
    edgeCases: [
      '没有元数据时显示“还没有登记详情”而非空白',
      'AI 标签为空时应显示未生成说明',
      '长来源路径或长标题需换行',
    ],
    contentGuidelines: [
      '元信息标签使用 2–4 个汉字的名词',
      'AI 标签标明示例或模型生成，避免被当作人工元数据',
      '空态写下一步，例如“点击任意卡片”',
    ],
    usage: {
      use: ['主区旁边需要持续显示选中资源信息时', '详情、关联与 AI 分层展示'],
      avoid: ['在小弹窗中复用整条信息栏', '把主要操作藏在信息栏页签内', '同时展示两个信息栏'],
    },
    implementation: {
      paths: [`${PREVIEW_PREFIX}previews/DemoInfoPanel.vue`],
      notes: '示例已实现页签与元信息展示；设计评审要求补充“未选择资源”的完整空态与空 AI 标签规则，设计记为“需修改”。',
    },
  },
  {
    id: 'demo-batch-bar',
    name: '批量操作条',
    category: '复合组件',
    summary: '多选后出现的底部批量操作条，集中显示计数、取消选择与危险操作。',
    status: state('approved', 'not-started', 'unverified'),
    previews: [
      preview(
        'states',
        '显示、操作与隐藏',
        '取消选择或移入回收站后批量条消失；可恢复 3 项示例选择。',
        BatchBarGallery,
      ),
    ],
    variants: ['已选 2 项', '已选多项', '无选择（隐藏）'],
    states: ['显示', '隐藏', '操作反馈'],
    anatomy: ['计数：“已选 N 项”', '占位弹性空间', '取消选择：ghost 按钮', '危险操作：danger 按钮'],
    specs: [
      '高约 52px，上边框 --demo-border，背景 --demo-surface',
      '内边距 10px 14px，操作按钮靠右，间距 8px',
      '窄容器保持单行，按钮使用小尺寸且文字不截断',
      '底部与壳层圆角对齐，不单独设置阴影',
    ],
    interactions: [
      '未选择时不渲染，避免空批量条占位',
      '取消选择立即清空选中的卡片',
      '移入回收站先弹确认，再执行；结果可撤销（由场景编排）',
    ],
    adaptations: [
      '窄容器保持单行，按钮使用小尺寸',
      '批量操作超过两个时折叠为“更多”菜单（待设计）',
      '键盘焦点按“取消选择 → 移入回收站”顺序移动',
    ],
    edgeCases: [
      '取消全部选择后批量条立即消失',
      '确认弹窗打开时底层批量条不可操作',
      '批量操作失败时应保留选择并给出原因',
    ],
    contentGuidelines: [
      '计数使用“已选 N 项”，超过 99 显示 99+（待实现）',
      '危险操作写清目的地，例如“移入回收站”',
      '不要用“确定”作为危险操作按钮',
    ],
    usage: {
      use: ['多选后的合集、回收站与批量标签操作', '任何需要一次处理多项资源的列表'],
      avoid: ['单条操作的常驻底部栏', '把危险操作放在最左侧主操作位', '没有撤销或确认的批量删除'],
    },
    implementation: {
      notes: '尚未进入项目实现；示例预览用于确认计数、按钮顺序与确认流程。',
    },
  },
  {
    id: 'demo-dialog',
    name: '确认弹窗',
    category: '复合组件',
    summary: '用于确认高风险操作的模态弹窗，展示后果、取消与确认。',
    status: state('approved', 'not-started', 'unverified'),
    previews: [
      preview(
        'gallery',
        '危险确认',
        '点击“取消”或“移入回收站”查看结果，再重新打开弹窗。',
        DialogGallery,
      ),
    ],
    variants: ['危险确认', '普通确认', '长说明'],
    states: ['打开', '取消', '确认', '关闭'],
    anatomy: [
      '遮罩：压暗背景，阻止底层操作',
      '容器：标题 + 说明 + 操作区',
      '取消：次按钮，默认安全出口',
      '确认：主按钮或危险按钮，写明动作',
    ],
    specs: [
      '宽度 min(380px, 100%)，内边距 20px，圆角 16px',
      '遮罩 rgba(14, 20, 30, 0.48)',
      '操作区右对齐，间距 8px，位于说明下方 18px',
      '使用浮层阴影 --demo-shadow-pop',
    ],
    interactions: [
      '确认 / 取消分别触发回调，示例只更新本地结果',
      '真实实现需要初始焦点、焦点循环与 Esc 关闭（示例未实现）',
      '打开期间底层内容不可操作',
    ],
    adaptations: [
      '窄容器下容器占满可用宽度，按钮同排',
      '长说明换行，不出现内部横向滚动',
      '高度超出视口时内部滚动并保持操作区可见（待实现）',
    ],
    edgeCases: [
      '危险操作标题用问句，说明写清不可逆或可恢复性',
      '确认包含数量与对象，不只写“确定删除吗”',
      '提交中禁用确认按钮，防止重复',
    ],
    contentGuidelines: [
      '标题：动作 + 问号，例如“移入回收站？”',
      '说明：影响对象 + 范围 + 是否可恢复',
      '按钮：动宾短语，具体动作优先于“确定”',
    ],
    usage: {
      use: ['删除、移入回收站、覆盖等破坏性操作', '离开未保存表单时的确认'],
      avoid: ['表单校验失败用弹窗打断输入', '用弹窗展示长内容或复杂表单', '在确认按钮上写“是”'],
    },
    implementation: {
      notes: '尚未进入项目实现；示例仅展示布局与按钮语义，未包含焦点循环。',
    },
  },
  {
    id: 'demo-toast',
    name: '反馈提示',
    category: '反馈提示',
    summary: '不打断当前操作的轻量反馈，支持操作按钮与错误重试（草案）。',
    status: state('draft', 'not-started', 'unverified'),
    previews: [
      preview(
        'gallery',
        '信息、成功、错误与操作',
        '点击“撤销”或“重试”查看操作反馈；提示不会自动消失。',
        ToastGallery,
      ),
    ],
    variants: ['信息', '成功', '错误', '带操作'],
    states: ['进入', '停留', '操作'],
    anatomy: [
      '容器：左侧语义色竖线 + 文本 + 操作按钮',
      '消息：一句结果或原因',
      '操作：可选，例如“撤销 / 重试”',
      '错误使用 role=alert，其余使用 role=status',
    ],
    specs: [
      '内边距 10px 12px，圆角 7px，间距 8px',
      '左侧 3px 语义色竖线：信息 / 成功 / 错误',
      '阴影 --demo-shadow，背景 --demo-surface',
      '窄容器下占满可用宽度',
    ],
    interactions: [
      '操作按钮执行撤销或重试，然后反馈结果',
      '自动消失时长与悬停暂停由真实实现决定（示例不自动消失）',
      '同屏最多显示 3 条，超出时排队（待设计）',
    ],
    adaptations: [
      '窄容器下操作按钮换行到消息下方',
      '长消息换行，不截断错误原因',
      '与屏幕边缘保持 12px 间距',
    ],
    edgeCases: [
      '重复错误合并计数（待实现）',
      '离开页面后仍有效的任务需要持久提示',
      '错误不要只靠红色表达，应有图标或语义文本',
    ],
    contentGuidelines: [
      '消息写“发生了什么 + 结果”，不写“操作成功”',
      '错误写“原因 + 下一步”，例如“加载失败：请确认本地服务已启动”',
      '操作按钮与消息内容对应，不超过 2 个汉字',
    ],
    usage: {
      use: ['移动、保存等可撤销的即时反馈', '后台任务完成或失败提示'],
      avoid: ['需要用户决策的确认（应使用弹窗）', '页面加载失败的主要错误（应使用页面内错误态）', '同时弹出多条相同消息'],
    },
    implementation: {
      notes: '草案阶段：尚未关联场景，也未进入项目实现；示例仅用于讨论信息层级。',
    },
  },
]

const scenarios: ScenarioReviewEntry[] = [
  {
    id: 'image-library',
    title: '图片库浏览',
    summary: '在应用壳层中浏览图片、选中资源并查看信息栏，同时覆盖加载中、空库与加载失败。',
    status: state('approved', 'implemented', 'consistent'),
    previews: [
      preview(
        'content',
        '有内容的图片库',
        '点击卡片，信息栏随之更新；切换视口观察壳层折叠。',
        LibraryScene,
      ),
      preview(
        'loading',
        '加载中',
        '保留壳层与标题，用骨架占位。',
        sceneVariant(LibraryStateScene, { mode: 'loading' }),
      ),
      preview(
        'empty',
        '空库',
        '首次使用时的空态与下一步入口。',
        sceneVariant(LibraryStateScene, { mode: 'empty' }),
      ),
      preview(
        'error',
        '加载失败',
        '说明原因、提供重试与诊断入口。',
        sceneVariant(LibraryStateScene, { mode: 'error' }),
      ),
    ],
    entry: '从侧栏“资源库”或顶部“图片”进入；默认打开最近添加的资源。',
    steps: [
      { title: '浏览网格', description: '卡片按统一节奏排列，窄容器自动降为两列。' },
      { title: '选中一张卡片', description: '卡片显示选中态，信息栏改为对应资源。' },
      { title: '切换信息栏页签', description: '详情 / 关联 / AI 在信息栏内切换，主区保持不变。' },
    ],
    branches: [
      '空库：显示导入入口与支持格式',
      '加载中：骨架占位，保留壳层与导航',
      '加载失败：说明原因，提供重新加载',
      '取消选择：信息栏回到未选择状态',
    ],
    exitPaths: ['点击侧栏“合集”进入合集', '切换顶部资源类型到视频或音频', '关闭应用（真实项目）'],
    componentIds: ['demo-shell', 'demo-media-card', 'demo-info-panel', 'demo-button'],
    fidelity: 'composition',
    implementation: {
      paths: [
        `${PREVIEW_PREFIX}scenes/LibraryScene.vue`,
        `${PREVIEW_PREFIX}scenes/LibraryStateScene.vue`,
      ],
      notes: '示例场景编排，不是正式页面；真实项目应指向自己的页面并说明保真度。',
    },
  },
  {
    id: 'search-filter',
    title: '搜索与筛选',
    summary: '在结果之上组合关键词、分类与排序，并处理无匹配与重置。',
    status: state('approved', 'in-progress', 'unverified'),
    previews: [
      preview(
        'default',
        '默认结果',
        '输入关键词、切换分类与排序，观察结果计数与网格同时变化。',
        SearchScene,
      ),
      preview(
        'multi-condition',
        '多条件：摄影 + 名称排序',
        '从已激活条件开始，可继续搜索或重置全部条件。',
        sceneVariant(SearchScene, { initialCategory: '摄影', initialSort: 'name' }),
      ),
      preview(
        'no-match',
        '无匹配',
        '输入不存在的关键词后的空态；清除条件即可恢复全部结果。',
        sceneVariant(SearchScene, { initialQuery: '不存在的资源' }),
      ),
    ],
    entry: '从图片库顶部进入搜索，或直接切换侧栏“搜索”。',
    steps: [
      { title: '输入关键词', description: '匹配标题、分类与元数据中的文本。' },
      { title: '选择分类', description: '分类标签单选，与关键词同时生效。' },
      { title: '调整排序', description: '最近添加、名称或文件大小。' },
      { title: '重置或清除条件', description: '恢复默认条件与全部结果。' },
    ],
    branches: [
      '无匹配：保留条件并显示清除入口',
      '关键词只含空格：忽略搜索条件',
      '多条件叠加：计数与网格同步更新',
      '长分类名：分类标签换行',
    ],
    exitPaths: ['点击卡片进入选中态', '清除全部条件恢复默认', '切换到其他资源类型（真实项目）'],
    componentIds: ['demo-shell', 'demo-filter-bar', 'demo-input', 'demo-media-card', 'demo-button'],
    fidelity: 'composition',
    implementation: {
      paths: [
        `${PREVIEW_PREFIX}scenes/SearchScene.vue`,
        `${PREVIEW_PREFIX}previews/DemoFilterBar.vue`,
      ],
      notes: '筛选条已有示例实现，但设计仍在评审；场景编排尚未进入正式页面。',
    },
  },
  {
    id: 'selection-batch',
    title: '选中与批量操作',
    summary: '多选资源后出现批量条，危险操作先确认，结果可撤销。',
    status: state('approved', 'in-progress', 'unverified'),
    previews: [
      preview(
        'flow',
        '多选、批量条、确认与撤销',
        '先点卡片多选，再用底部批量条移入回收站；在弹窗中确认或取消，之后可撤销。',
        SelectionScene,
      ),
    ],
    entry: '从侧栏“合集”进入“城市散步”。',
    steps: [
      { title: '点击卡片多选', description: '已选卡片显示主色描边与对勾，底部批量条出现。' },
      { title: '点击“移入回收站”', description: '打开确认弹窗，说明将影响的数量与可恢复性。' },
      { title: '在弹窗中确认', description: '资源从当前合集移除，并给出结果提示。' },
      { title: '撤销', description: '结果提示中的“撤销”恢复刚才移出的示例资源。' },
    ],
    branches: [
      '取消弹窗：选择保持不变',
      '取消选择：批量条消失',
      '全部移出：合集显示空态',
      '撤销：资源恢复到列表',
    ],
    exitPaths: ['取消选择后继续浏览', '撤销批量操作', '切换到其他合集'],
    componentIds: ['demo-shell', 'demo-media-card', 'demo-batch-bar', 'demo-dialog', 'demo-button'],
    fidelity: 'composition',
    implementation: {
      paths: [`${PREVIEW_PREFIX}scenes/SelectionScene.vue`],
      notes: '示例场景只使用本地状态演示流程；真实项目需接入权限、回收站与失败回滚。',
    },
  },
  {
    id: 'settings-theme',
    title: '设置与主题',
    summary: '覆盖在页面上的设置弹窗：外观、密度、启动行为、只读路径与保存反馈。',
    status: state('draft', 'not-started', 'unverified'),
    previews: [
      preview(
        'dialog',
        '设置弹窗（示例）',
        '外观切换只作用于弹窗自身；保存只更新本地提示。',
        SettingsScene,
      ),
    ],
    entry: '计划从顶部栏右侧的“设置”入口打开；示例以常驻弹窗展示。',
    steps: [
      { title: '打开设置', description: '弹窗覆盖在资源页面上方，底层被遮罩。' },
      { title: '切换外观与密度', description: '外观有浅色 / 深色；紧凑密度与启动行为使用开关。' },
      { title: '编辑资源库名称', description: '存储位置只读，自动扫描禁用并说明原因。' },
      { title: '保存或取消', description: '保存给出本地反馈；取消恢复初始值。' },
    ],
    branches: [
      '存储路径只读：显示原因，不提供编辑',
      '自动扫描禁用：说明由桌面端策略控制',
      '保存：显示“未写入任何存储”的示例反馈',
      '取消：恢复初始值',
    ],
    exitPaths: ['保存后关闭弹窗（真实项目）', '取消后关闭弹窗（真实项目）'],
    componentIds: ['demo-shell', 'demo-input', 'demo-switch', 'demo-button'],
    fidelity: 'composition',
    implementation: {
      notes: '示例预览，设计仍为草稿；尚未进入项目实现。',
    },
  },
  {
    id: 'privacy-locked',
    title: '隐私库与回收站',
    summary: '隐私库的口令锁定、错误提示、解锁后空态与权限受限状态。',
    status: state('draft', 'not-started', 'unverified'),
    previews: [
      preview(
        'locked',
        '口令锁定',
        '演示口令 design；空值、错误与成功状态都可触发。',
        LockedScene,
      ),
      preview(
        'restricted',
        '权限受限',
        '无权限时禁用入口并说明原因。',
        RestrictedScene,
      ),
    ],
    entry: '从侧栏“隐私库”进入。',
    steps: [
      { title: '进入隐私库', description: '未解锁时只显示锁定说明与口令输入。' },
      { title: '输入口令', description: '空值给出必填错误；错误口令给出重试提示。' },
      { title: '解锁成功', description: '显示隐私库空态与“重新锁定”。' },
      { title: '重新锁定', description: '回到锁定状态并清空输入。' },
    ],
    branches: [
      '空口令：请输入访问口令',
      '错误口令：口令不正确，请重试',
      '正确口令：解锁并显示空态',
      '无权限：显示受限说明与禁用操作',
    ],
    exitPaths: ['重新锁定', '切换侧栏到其他工作区', '关闭应用（真实项目）'],
    componentIds: ['demo-shell', 'demo-input', 'demo-button'],
    fidelity: 'composition',
    implementation: {
      notes: '尚未设计定稿；示例仅验证锁定的状态与交互骨架，不接入鉴权。',
    },
  },
  {
    id: 'import',
    title: '导入资源',
    summary: '批量导入的入口、来源选择、预览、进度与失败处理尚未开始设计；本条目只占位以暴露覆盖空白。',
    status: state('not-designed', 'not-started', 'unverified'),
    previews: [],
    componentIds: [],
  },
]

const baseCatalog: DesignReviewCatalog = {
  project: {
    name: 'Design Review Kit 示例',
    description: '审查台基础设施的示例内容；不是共享设计系统，也不连接真实业务数据。',
    version: '0.5.0-demo',
  },
  components,
  scenarios,
  pages: [
    { id: 'foundations', title: '设计基础', component: FoundationsPage },
    { id: 'motion', title: '动效拆解', component: MotionPage },
  ],
}

const MappingView = defineComponent({
  name: 'DemoMappingPage',
  setup: () => () => h(MappingPage, { catalog: baseCatalog }),
})

export const catalog: DesignReviewCatalog = {
  ...baseCatalog,
  pages: [
    ...(baseCatalog.pages ?? []),
    { id: 'mapping', title: '实现映射', component: MappingView },
  ],
}
