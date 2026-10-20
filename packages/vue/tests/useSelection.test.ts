import { describe, expect, it } from 'vitest'

import { useSelection } from '../src'

describe('useSelection', () => {
  it('selects, toggles and clears items', () => {
    const selection = useSelection<number>()

    selection.select(1)
    expect(selection.selectedIds.value).toEqual([1])
    expect(selection.selectedId.value).toBe(1)

    selection.toggle(2)
    expect(selection.selectedIds.value).toEqual([1, 2])
    expect(selection.count.value).toBe(2)

    selection.toggle(1)
    expect(selection.selectedIds.value).toEqual([2])
    expect(selection.selectedId.value).toBe(2)

    selection.clear()
    expect(selection.selectedIds.value).toEqual([])
    expect(selection.activeId.value).toBeNull()
  })

  it('selects ranges from the anchor', () => {
    const selection = useSelection<string>()
    const ordered = ['a', 'b', 'c', 'd']

    selection.select('b')
    selection.selectRange(ordered, 'd')

    expect(selection.selectedIds.value).toEqual(['b', 'c', 'd'])
    expect(selection.selectedId.value).toBe('d')
  })

  it('removes ids and updates the active id', () => {
    const selection = useSelection<number>({ initial: [1, 2, 3] })

    selection.remove([3])
    expect(selection.selectedIds.value).toEqual([1, 2])
    expect(selection.activeId.value).toBe(2)
  })
})
