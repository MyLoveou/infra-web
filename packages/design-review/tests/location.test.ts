import { describe, expect, it } from 'vitest'

import { parseReviewLocation, serializeReviewLocation } from '../src/location'

describe('review location', () => {
  it('parses entry routes with preview and list context', () => {
    expect(
      parseReviewLocation(
        '#/components/filter-bar?theme=dark&viewport=narrow&zoom=actual&motion=reduce&density=compact',
      ),
    ).toEqual({
      route: { view: 'components', componentId: 'filter-bar' },
      themeId: 'dark',
      viewportId: 'narrow',
      zoom: 'actual',
      motionMode: 'reduce',
      density: 'compact',
    })
    expect(parseReviewLocation('#/scenarios/image-library')).toEqual({
      route: { view: 'scenarios', scenarioId: 'image-library' },
    })
    expect(parseReviewLocation('#/page/foundations?motion=full')).toEqual({
      route: { view: 'page', pageId: 'foundations' },
      motionMode: 'normal',
    })
    expect(parseReviewLocation('#/overview?motion=slow&zoom=scale')).toEqual({
      route: { view: 'overview' },
      motionMode: 'slow',
      zoom: 'scale',
    })
  })

  it('parses list and core routes and falls back for unknown paths', () => {
    expect(parseReviewLocation('#/components').route).toEqual({ view: 'components' })
    expect(parseReviewLocation('#/scenarios').route).toEqual({ view: 'scenarios' })
    expect(parseReviewLocation('#/coverage').route).toEqual({ view: 'coverage' })
    expect(parseReviewLocation('#/nope/thing').route).toEqual({ view: 'overview' })
    expect(parseReviewLocation('').route).toEqual({ view: 'overview' })
    expect(parseReviewLocation('#').route).toEqual({ view: 'overview' })
  })

  it('ignores unknown query values and keeps valid ones', () => {
    expect(
      parseReviewLocation(
        '#/overview?theme=&viewport=wide&zoom=weird&motion=fast&density=loose&x=1',
      ),
    ).toEqual({
      route: { view: 'overview' },
      viewportId: 'wide',
    })
  })

  it('serializes and round-trips encoded ids and context', () => {
    const state = {
      route: { view: 'components' as const, componentId: 'a/b c' },
      themeId: 'dark',
      viewportId: 'fit',
      zoom: 'actual' as const,
      motionMode: 'slow' as const,
      density: 'compact' as const,
    }
    const hash = serializeReviewLocation(state)
    expect(hash).toBe(
      '#/components/a%2Fb%20c?theme=dark&viewport=fit&zoom=actual&motion=slow&density=compact',
    )
    expect(parseReviewLocation(hash)).toEqual(state)
  })

  it('serializes page, scenario and overview routes', () => {
    expect(serializeReviewLocation({ route: { view: 'page', pageId: 'design specs' } })).toBe(
      '#/page/design%20specs',
    )
    expect(serializeReviewLocation({ route: { view: 'scenarios' } })).toBe('#/scenarios')
    expect(
      serializeReviewLocation({
        route: { view: 'scenarios', scenarioId: 'search-filter' },
        zoom: 'scale',
        motionMode: 'reduce',
      }),
    ).toBe('#/scenarios/search-filter?zoom=scale&motion=reduce')
    expect(serializeReviewLocation({ route: { view: 'overview' } })).toBe('#/overview')
  })
})
