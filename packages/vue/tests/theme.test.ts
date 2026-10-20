import { afterEach, describe, expect, it } from 'vitest'

import {
  applyBuiltinTheme,
  applyUserThemeCss,
  clearUserTheme,
  readCssVariable,
} from '../src'

describe('theme utilities', () => {
  afterEach(() => {
    clearUserTheme()
    delete document.documentElement.dataset.theme
  })

  it('applies builtin themes', () => {
    applyBuiltinTheme('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('injects and clears user theme CSS', () => {
    applyUserThemeCss(':root { --infra-primary: red; }')

    expect(document.documentElement.dataset.theme).toBe('custom')
    expect(document.getElementById('infra-user-theme')?.textContent).toContain('--infra-primary')
    expect(readCssVariable('--infra-primary')).toBe('red')

    clearUserTheme()
    expect(document.getElementById('infra-user-theme')).toBeNull()
  })
})
