import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import {
  AppConfirmDialog,
  AppImageUrlWithUpload,
  AppListShell,
  AppMediaCard,
  AppPager,
  AppPagination,
  AppViewSwitch,
} from '../src/components'

describe('AppPagination', () => {
  it('renders page buttons and emits page changes', async () => {
    const wrapper = mount(AppPagination, {
      props: { page: 2, totalPages: 3 },
    })

    expect(wrapper.findAll('.app-pagination__btn')).toHaveLength(5)
    expect(wrapper.find('[aria-current="page"]').text()).toBe('2')

    await wrapper.find('button[aria-label="下一页"]').trigger('click')
    expect(wrapper.emitted('update:page')).toEqual([[3]])
  })
})

describe('AppPager', () => {
  it('emits page changes and refresh', async () => {
    const wrapper = mount(AppPager, {
      props: { page: 1, totalPages: 3, count: 12 },
    })

    await wrapper.findAll('button')[1]?.trigger('click')
    await wrapper.findAll('button')[2]?.trigger('click')

    expect(wrapper.emitted('update:page')).toEqual([[2]])
    expect(wrapper.emitted('refresh')).toHaveLength(1)
  })
})

describe('AppListShell', () => {
  it('renders empty and error states', () => {
    const empty = mount(AppListShell, {
      props: { title: '列表', empty: true, emptyText: '没有内容' },
    })
    expect(empty.text()).toContain('没有内容')

    const failed = mount(AppListShell, {
      props: { title: '列表', error: '接口失败' },
    })
    expect(failed.text()).toContain('接口失败')
    expect(failed.find('[role="alert"]').exists()).toBe(true)
  })
})

describe('AppViewSwitch', () => {
  it('emits view changes', async () => {
    const wrapper = mount(AppViewSwitch, {
      props: {
        modelValue: 'grid',
        items: [
          { label: '网格', value: 'grid' },
          { label: '列表', value: 'list' },
        ],
      },
    })

    await wrapper.findAll('button')[1]?.trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([['list']])
    expect(wrapper.emitted('change')).toEqual([['list']])
  })
})

describe('AppMediaCard', () => {
  it('renders cover, title and click events', async () => {
    const wrapper = mount(AppMediaCard, {
      props: { title: '示例资源', coverUrl: 'https://cdn.test/a.jpg', badge: 'NEW' },
    })

    expect(wrapper.find('img').attributes('alt')).toBe('示例资源')
    expect(wrapper.text()).toContain('NEW')

    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('exposes selected state to assistive technology', () => {
    const wrapper = mount(AppMediaCard, {
      props: { title: '示例资源', selected: true },
    })

    expect(wrapper.attributes('aria-pressed')).toBe('true')
  })
})

describe('AppImageUrlWithUpload', () => {
  it('mirrors an external URL on blur', async () => {
    const mirror = async () => ({ url: 'https://local.test/image.png', mirrored: true })
    const wrapper = mount(AppImageUrlWithUpload, {
      props: { modelValue: 'https://cdn.test/image.png', mirror },
    })

    await wrapper.find('input[type="text"]').trigger('blur')
    await flushPromises()

    expect(wrapper.emitted('update:modelValue')).toEqual([['https://local.test/image.png']])
    expect(wrapper.emitted('mirrored')).toHaveLength(1)
  })

  it('uses the label as the text input accessible name', () => {
    const wrapper = mount(AppImageUrlWithUpload, {
      props: { modelValue: '', label: '封面图' },
    })

    expect(wrapper.find('input[type="text"]').attributes('aria-label')).toBe('封面图')
  })
})

describe('AppConfirmDialog', () => {
  it('emits confirm and cancel', async () => {
    const wrapper = mount(AppConfirmDialog, {
      props: { open: true, title: '删除' },
      global: { stubs: { teleport: true } },
    })

    await wrapper.find('.app-dialog__btn--primary').trigger('click')
    await wrapper.find('.app-dialog__btn:not(.app-dialog__btn--primary)').trigger('click')

    expect(wrapper.emitted('confirm')).toHaveLength(1)
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(wrapper.emitted('update:open')).toEqual([[false]])
  })
})
