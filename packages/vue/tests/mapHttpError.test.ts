import { describe, expect, it } from 'vitest'

import { HttpError, mapHttpError } from '../src'

describe('mapHttpError', () => {
  it('maps timeouts', () => {
    const mapped = mapHttpError(new HttpError('timeout', { status: 0, code: 'timeout' }), '加载')
    expect(mapped.title).toBe('加载失败')
    expect(mapped.description).toContain('超时')
  })

  it('maps HTTP status codes', () => {
    expect(
      mapHttpError(new HttpError('forbidden', { status: 403 }), '保存').description,
    ).toContain('权限')
    expect(mapHttpError(new HttpError('missing', { status: 404 }), '删除').description).toContain(
      '不存在',
    )
    expect(mapHttpError(new HttpError('boom', { status: 503 }), '提交').description).toContain(
      '服务暂时不可用',
    )
  })

  it('prefers API detail payloads and clips sensitive data', () => {
    const mapped = mapHttpError(
      new HttpError('bad request', {
        status: 422,
        payload: { detail: 'Bearer abc token=secret 参数不合法' },
      }),
      '保存',
    )
    expect(mapped.description).toContain('参数不合法')
    expect(mapped.description).not.toContain('Bearer abc')
    expect(mapped.description).not.toContain('secret')
  })

  it('supports axios-like errors', () => {
    const mapped = mapHttpError({ code: 'ECONNABORTED', message: 'timeout of 1000ms' }, '请求')
    expect(mapped.description).toContain('超时')
  })

  it('falls back to Error messages', () => {
    expect(mapHttpError(new Error('something broke'), '操作').description).toBe('something broke')
  })
})
