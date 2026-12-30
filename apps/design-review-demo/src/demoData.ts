export type DemoCategory = '插画' | '摄影' | '设计'

export interface DemoItem {
  id: string
  title: string
  subtitle: string
  category: DemoCategory
  tone: 1 | 2 | 3 | 4
  size: number
  badge?: string
  noCover?: boolean
}

export const demoItems: DemoItem[] = [
  {
    id: 'dune',
    title: '沙丘与风声',
    subtitle: '插画 · 4.2 MB',
    category: '插画',
    tone: 2,
    size: 4200,
    badge: '4K',
  },
  {
    id: 'harbor',
    title: '港口清晨',
    subtitle: '摄影 · 6.8 MB',
    category: '摄影',
    tone: 1,
    size: 6800,
  },
  {
    id: 'poster',
    title: '城市散步海报合集（长标题示例）',
    subtitle: '设计 · 2.1 MB',
    category: '设计',
    tone: 3,
    size: 2100,
  },
  {
    id: 'seaside',
    title: '海边逆光',
    subtitle: '摄影 · 3.4 MB',
    category: '摄影',
    tone: 4,
    size: 3400,
    badge: 'RAW',
  },
  {
    id: 'sketch',
    title: '未命名草稿',
    subtitle: '插画 · 1.2 MB',
    category: '插画',
    tone: 3,
    size: 1200,
    noCover: true,
  },
  {
    id: 'layout',
    title: '编辑版式研究',
    subtitle: '设计 · 1.9 MB',
    category: '设计',
    tone: 2,
    size: 1900,
  },
]

export const demoCategories = ['插画', '摄影', '设计']

export function filterDemoItems(
  items: DemoItem[],
  options: { query?: string; category?: string; sort?: string } = {},
): DemoItem[] {
  const query = options.query?.trim().toLowerCase() ?? ''
  const filtered = items.filter((item) => {
    const matchesCategory =
      !options.category || options.category === 'all' || item.category === options.category
    const haystack = `${item.title} ${item.subtitle} ${item.category}`.toLowerCase()
    return matchesCategory && (!query || haystack.includes(query))
  })
  if (options.sort === 'name') {
    return [...filtered].sort((left, right) => left.title.localeCompare(right.title, 'zh-Hans-CN'))
  }
  if (options.sort === 'size') {
    return [...filtered].sort((left, right) => right.size - left.size)
  }
  return filtered
}

export function itemMeta(item: DemoItem): Array<{ label: string; value: string }> {
  return [
    { label: '分类', value: item.category },
    { label: '大小', value: item.subtitle.split(' · ')[1] ?? '—' },
    { label: '来源', value: '本地导入（示例）' },
    { label: '添加时间', value: '2026-12-28 21:40' },
  ]
}
