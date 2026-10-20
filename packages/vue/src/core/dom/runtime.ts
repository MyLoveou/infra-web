/**
 * 浏览器运行时判断、剪贴板与下载工具；SSR 下安全降级。
 */
export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined'
}

export function isSSR(): boolean {
  return !isBrowser()
}

export async function copyText(text: string): Promise<void> {
  if (!isBrowser()) throw new Error('copyText 仅可在浏览器环境使用')
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  try {
    if (!document.execCommand('copy')) throw new Error('复制失败')
  } finally {
    textarea.remove()
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  if (!isBrowser()) throw new Error('downloadBlob 仅可在浏览器环境使用')
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.style.display = 'none'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

export function downloadText(
  text: string,
  filename: string,
  mime = 'text/plain;charset=utf-8',
): void {
  downloadBlob(new Blob([text], { type: mime }), filename)
}
