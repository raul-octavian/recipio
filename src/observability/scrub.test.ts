import { describe, expect, it } from 'vitest'
import { scrubEvent } from './scrub'

const email = 'ana.popescu+retete@example.co.uk'

function eventWithLeakage() {
  return {
    message: `Failed to save for ${email}`,
    exception: { values: [{ type: 'Error', value: `Could not save ${email}` }] },
    breadcrumbs: [
      {
        message: `clicked while signed in as ${email}`,
        data: {
          url: 'https://recipio.app/recipes/mama-papanasi?title=Papanasi',
          info: `sent to ${email}`,
        },
      },
    ],
    request: {
      url: 'https://recipio.app/recipes/cozonac-cu-nuca?v=saved',
      query_string: 'title=Papanasi&q=cozonac',
      data: { content: 'Amesteca faina cu ouale si laptele' },
      cookies: { session: 'cookie-value' },
      headers: { 'content-type': 'application/json', authorization: 'Bearer secret', cookie: 'session=abc' },
    },
    user: { id: 'user-1', email },
    tags: { route: '/add' },
    extra: {
      title: 'Papanasi cu smantana',
      content: 'Amesteca faina cu ouale',
      ingredients: ['faina', 'oua'],
      staticRoute: '/settings',
    },
    contexts: { recipe: { body: 'secret recipe body' } },
  }
}

describe('scrubEvent', () => {
  it('removes email addresses from the message, exception value and breadcrumbs', () => {
    const scrubbed = scrubEvent(eventWithLeakage())

    expect(scrubbed.message).toBe('Failed to save for [redacted-email]')
    expect(scrubbed.exception.values[0].value).toBe('Could not save [redacted-email]')
    expect(scrubbed.breadcrumbs[0].message).toBe('clicked while signed in as [redacted-email]')
    expect(scrubbed.breadcrumbs[0].data.info).toBe('sent to [redacted-email]')
  })

  it('removes recipe text held under sensitive keys in extra, contexts and tags', () => {
    const scrubbed = scrubEvent(eventWithLeakage())

    expect(scrubbed.extra.title).toBe('[redacted]')
    expect(scrubbed.extra.content).toBe('[redacted]')
    expect(scrubbed.extra.ingredients).toBe('[redacted]')
    expect(scrubbed.contexts.recipe).toBe('[redacted]')
  })

  it('removes a recipe title from the URL path and the query string', () => {
    const scrubbed = scrubEvent(eventWithLeakage())

    expect(scrubbed.request.url).toBe('https://recipio.app/recipes/[redacted]?v=[redacted]')
    expect(scrubbed.request.query_string).toBe('[redacted]=[redacted]&[redacted]=[redacted]')
    expect(scrubbed.breadcrumbs[0].data.url).toBe('https://recipio.app/recipes/[redacted]?[redacted]=[redacted]')
  })

  it('redacts slug-like segments in external and relative URLs but keeps static routes', () => {
    const scrubbed = scrubEvent({
      request: { url: 'https://blog.example/retete/prajitura-cu-visine-si-frisca/' },
      extra: {
        source: 'https://blog.example/retete/papanasi-cu-smantana',
        encoded: '/retete/prajitura%20cu%20visine',
        romanian: 'https://blog.example/retete/plăcintă-cu-mere',
        relative: '/recipes/title?title=foo',
        printable: '/recipes/mama-papanasi/print',
        staticRoute: '/add',
        otherStaticRoute: '/settings',
      },
    })

    expect(scrubbed.request.url).toBe('https://blog.example/retete/[redacted]/')
    expect(scrubbed.extra.source).toBe('https://blog.example/retete/[redacted]')
    expect(scrubbed.extra.encoded).toBe('/retete/[redacted]')
    expect(scrubbed.extra.romanian).toBe('https://blog.example/retete/[redacted]')
    expect(scrubbed.extra.relative).toBe('/recipes/[redacted]?[redacted]=[redacted]')
    expect(scrubbed.extra.printable).toBe('/recipes/[redacted]/print')
    expect(scrubbed.extra.staticRoute).toBe('/add')
    expect(scrubbed.extra.otherStaticRoute).toBe('/settings')
  })

  it('strips request bodies, cookies, auth headers and the user email', () => {
    const scrubbed = scrubEvent(eventWithLeakage())

    expect(scrubbed.request.data).toBeUndefined()
    expect(scrubbed.request.cookies).toBeUndefined()
    expect(scrubbed.request.headers.authorization).toBeUndefined()
    expect(scrubbed.request.headers.cookie).toBeUndefined()
    expect(scrubbed.request.headers['content-type']).toBe('application/json')
    expect(scrubbed.user.email).toBeUndefined()
    expect(scrubbed.user.id).toBe('user-1')
    expect(scrubbed.tags.route).toBe('/add')
  })

  it('redacts single-parameter query strings, single-hyphen slugs and hash fragments', () => {
    const scrubbed = scrubEvent({
      request: {
        url: 'https://recipio.app/settings?title=Papanasi#mama-papanasi',
        query_string: 'title=Papanasi',
      },
      extra: { oneHyphen: '/retete/prajitura-crema' },
    })

    expect(scrubbed.request.query_string).toBe('[redacted]=[redacted]')
    expect(JSON.stringify(scrubbed)).not.toContain('Papanasi')
    expect(JSON.stringify(scrubbed)).not.toContain('mama-papanasi')
    expect(JSON.stringify(scrubbed)).not.toContain('prajitura-crema')
    expect(scrubbed.extra.oneHyphen).toBe('/retete/[redacted]')
  })

  it('keeps app static route segments like /sign-in and redacts percent-encoded diacritics slugs', () => {
    const scrubbed = scrubEvent({
      request: { url: 'https://recipio.app/sign-in?next=https%3A%2F%2Fevil.example' },
      extra: {
        encodedDiacritics: 'https://blog.example/retete/pl%C4%83cint%C4%83',
        sourceSegment: 'https://recipio.app/recipes/some-id/source',
      },
    })

    expect(scrubbed.request.url).toBe('https://recipio.app/sign-in?[redacted]=[redacted]')
    expect(scrubbed.extra.encodedDiacritics).toBe('https://blog.example/retete/[redacted]')
    expect(scrubbed.extra.sourceSegment).toBe('https://recipio.app/recipes/[redacted]/source')
  })

  it('removes username and ip_address from user while preserving readable stack frames', () => {
    const scrubbed = scrubEvent({
      user: { id: 'user-1', email, username: 'anacooks', ip_address: '192.168.1.20' },
      exception: {
        values: [
          {
            type: 'Error',
            value: `broken for ${email}`,
            stacktrace: {
              frames: [
                { filename: 'src/app/recipe.ts', function: 'saveRecipe', lineno: 42, colno: 7 },
                { filename: 'src/domain/units.ts', function: 'formatAmount', lineno: 12, colno: 3 },
              ],
            },
          },
        ],
      },
    })

    expect(scrubbed.user).toEqual({ id: 'user-1' })
    expect(scrubbed.exception.values[0].stacktrace.frames).toEqual([
      { filename: 'src/app/recipe.ts', function: 'saveRecipe', lineno: 42, colno: 7 },
      { filename: 'src/domain/units.ts', function: 'formatAmount', lineno: 12, colno: 3 },
    ])
    expect(scrubbed.exception.values[0].value).toBe('broken for [redacted-email]')
  })

  it('redacts title-like query keys and bare params while keeping known filter keys', () => {
    const scrubbed = scrubEvent({
      request: {
        url: 'https://recipio.app/export?mama-papanasi=1&?x=1',
        query_string: 'mama-papanasi=1',
      },
      extra: {
        encodedKeyUrl: 'https://recipio.app/export?Papanasi',
        relative: '/?q=Papanasi&v=saved',
        single: '?Papanasi',
      },
    })

    expect(scrubbed.request.query_string).toBe('[redacted]=[redacted]')
    expect(JSON.stringify(scrubbed)).not.toContain('mama-papanasi')
    expect(JSON.stringify(scrubbed)).not.toContain('Papanasi')
    expect(scrubbed.extra.encodedKeyUrl).toBe('https://recipio.app/export?[redacted]')
    expect(scrubbed.extra.relative).toBe('/?[redacted]=[redacted]&v=[redacted]')

    const nonString = scrubEvent({
      request: { query_string: { q: 'Papanasi' }, data: undefined },
      extra: { pairs: [['title', 'Papanasi']] },
    })
    expect(nonString.request.query_string).toBeUndefined()
    expect(JSON.stringify(nonString.request)).not.toContain('Papanasi')
  })

  it('redacts diacritic/quoted emails, normalised sensitive keys and frame vars', () => {
    const scrubbed = scrubEvent({
      message: 'Fails for ionuț.popescu@example.ro and "ana popescu"@example.com and josé@example.com',
      extra: { recipe_title: 'Mama papanasi', recipe_name: 'Cozonac', note: 'Cuptorul', description: 'Aluat' },
      breadcrumbs: [{ data: { note: 'Pas 1', url: '/recipes/cozonac#smantana' } }],
      exception: {
        values: [
          {
            value: 'x',
            stacktrace: {
              frames: [{ filename: 'src/app/a.ts', function: 'a', lineno: 3, vars: { title: 'Papanasi', body: 'secret' } }],
            },
          },
        ],
      },
    })
    const serialized = JSON.stringify(scrubbed)
    for (const secret of ['ionuț.popescu@example.ro', 'josé@example.com', 'ana popescu', 'Mama papanasi', 'Cozonac', 'smantana', 'secret', 'Papanasi']) {
      expect(serialized).not.toContain(secret)
    }
    const frame = scrubbed.exception.values[0].stacktrace.frames[0]
    expect(frame.filename).toBe('src/app/a.ts')
    expect(frame.vars).toBeUndefined()
    expect(scrubbed.breadcrumbs[0].data.url).toBe('/recipes/[redacted]')
  })

  it('returns a scrubbed copy and never mutates the input', () => {
    const original = eventWithLeakage()
    const snapshot = structuredClone(original)

    const scrubbed = scrubEvent(original)

    expect(original).toEqual(snapshot)
    expect(scrubbed).not.toBe(original)
    expect(scrubbed.request).not.toBe(original.request)
  })
})
