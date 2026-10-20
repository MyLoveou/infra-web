/**
 * 主题应用工具：切换 data-theme、注入 / 清理自定义 CSS、读取 CSS 变量。
 *
 * 不依赖具体 UI 框架，适合作为设计 token 与运行时主题的薄封装。
 */
const DEFAULT_STYLE_ID = 'infra-user-theme'

export interface ApplyThemeOptions {
  attribute?: string
  styleId?: string
  root?: HTMLElement
}

function rootElement(options: ApplyThemeOptions): HTMLElement | null {
  if (options.root) return options.root
  if (typeof document === 'undefined') return null
  return document.documentElement
}

function styleId(options: ApplyThemeOptions): string {
  return options.styleId ?? DEFAULT_STYLE_ID
}

function attribute(options: ApplyThemeOptions): string {
  return options.attribute ?? 'theme'
}

export function applyBuiltinTheme(theme: string, options: ApplyThemeOptions = {}): void {
  if (typeof document === 'undefined') return
  document.getElementById(styleId(options))?.remove()
  const root = rootElement(options)
  if (!root) return
  root.dataset[attribute(options)] = theme
}

export function applyUserThemeCss(css: string, options: ApplyThemeOptions = {}): void {
  if (typeof document === 'undefined') return
  const root = rootElement(options)
  if (!root) return
  const name = attribute(options)
  const previousTheme = root.dataset[name]
  const id = styleId(options)
  const existing = document.getElementById(id) as HTMLStyleElement | null
  const previousCss = existing?.textContent ?? null

  try {
    root.dataset[name] = 'custom'
    const element = existing ?? document.createElement('style')
    element.id = id
    element.textContent = css
    if (!existing) document.head.appendChild(element)
  } catch (error) {
    if (previousTheme === undefined) delete root.dataset[name]
    else root.dataset[name] = previousTheme
    const element = document.getElementById(id)
    if (previousCss === null) element?.remove()
    else if (element) element.textContent = previousCss
    throw error
  }
}

export function clearUserTheme(options: ApplyThemeOptions = {}): void {
  if (typeof document === 'undefined') return
  document.getElementById(styleId(options))?.remove()
}

export function readCssVariable(name: string, root?: HTMLElement): string {
  if (typeof document === 'undefined') return ''
  const element = root ?? document.documentElement
  return getComputedStyle(element).getPropertyValue(name).trim()
}

export function readCssVariables(
  names: readonly string[],
  root?: HTMLElement,
): Record<string, string> {
  return Object.fromEntries(names.map((name) => [name, readCssVariable(name, root)]))
}
