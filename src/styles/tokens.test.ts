import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tokensJson from '../../docs/design/tokens.json'
import {
  contrastRatio,
  findContrastFailures,
  isContrastAccessible,
  TEXT_BACKGROUND_PAIRS,
  tokens,
} from './tokens'

describe('tokens: contrast ratio math', () => {
  it('computes canonical WCAG reference values', () => {
    expect(Math.round(contrastRatio('#FFFFFF', '#000000') * 100)).toBe(2100)
    expect(Math.round(contrastRatio('#000000', '#FFFFFF') * 100)).toBe(2100)
    expect(contrastRatio('#767676', '#FFFFFF')).toBeCloseTo(4.54, 2)
    expect(isContrastAccessible('#767676', '#FFFFFF')).toBe(true)
    expect(isContrastAccessible('#777777', '#FFFFFF')).toBe(false)
  })
})

describe('tokens: semantic pair contrast (light and dark)', () => {
  it('finds no failures on the real tokens', () => {
    const failures = findContrastFailures(tokens.color)
    expect(failures).toEqual([])
  })

  it('flags a deliberately bad pair so the test catches low contrast', () => {
    const bad = {
      light: { ...tokens.color.light, ink: '#F5F5F5' },
      dark: tokens.color.dark,
    }
    const failures = findContrastFailures(bad as {
      light: Record<string, string>
      dark: Record<string, string>
    })
    expect(failures.length).toBeGreaterThan(0)
    const inkOnPaper = failures.find(
      (f) =>
        f.foreground === 'ink' &&
        f.background === 'paper' &&
        f.theme === 'light',
    )
    expect(inkOnPaper).toBeDefined()
    expect(inkOnPaper!.ratio).toBeLessThan(4.5)
  })

  it('every semantic text/background pair passes 4.5:1 in both themes', () => {
    const pairs: Array<[string, string]> = [
      ['ink', 'paper'],
      ['ink', 'surface'],
      ['ink', 'sunken'],
      ['ink-muted', 'paper'],
      ['ink-muted', 'surface'],
      ['ink-muted', 'sunken'],
      ['accent', 'paper'],
      ['accent', 'surface'],
      ['accent', 'sunken'],
      ['accent-ink', 'accent'],
      ['accent', 'accent-soft'],
      ['ink', 'accent-soft'],
      ['ink-muted', 'accent-soft'],
      ['note-ink', 'note'],
      ['ink', 'note'],
      ['note-important-ink', 'note-important'],
      ['danger', 'paper'],
      ['danger', 'surface'],
      ['danger', 'sunken'],
      ['success', 'paper'],
      ['success', 'surface'],
      ['success', 'sunken'],
    ]
    // Guard against the covered pair list silently shrinking or drifting from tokens.ts.
    const keyOf = (pair: readonly string[]) => pair.join(' on ')
    expect(TEXT_BACKGROUND_PAIRS.map(keyOf).sort()).toEqual(pairs.map(keyOf).sort())

    // Every non-surface foreground token in tokens.json is covered by at least one pair.
    const nonForeground = new Set(['paper', 'surface', 'sunken', 'accent-soft', 'line', 'note', 'note-important', 'focus-ring'])
    for (const name of Object.keys(tokens.color.light)) {
      if (nonForeground.has(name)) continue
      expect(TEXT_BACKGROUND_PAIRS.some(([fg]) => fg === name), `foreground coverage for ${name}`).toBe(true)
    }

    // Unknown/missing token names throw instead of being silently skipped.
    const missing = { light: { ...tokens.color.light } as Record<string, string | undefined>, dark: { ...tokens.color.dark } }
    delete missing.light['note-ink']
    expect(() => findContrastFailures(missing as { light: Record<string, string>; dark: Record<string, string> })).toThrow()

    for (const [fg, bg] of pairs) {
      const lightFg = tokens.color.light[fg as keyof typeof tokens.color.light]
      const lightBg = tokens.color.light[bg as keyof typeof tokens.color.light]
      const darkFg = tokens.color.dark[fg as keyof typeof tokens.color.dark]
      const darkBg = tokens.color.dark[bg as keyof typeof tokens.color.dark]
      expect(
        isContrastAccessible(lightFg, lightBg),
        `light ${fg} on ${bg}`,
      ).toBe(true)
      expect(
        isContrastAccessible(darkFg, darkBg),
        `dark ${fg} on ${bg}`,
      ).toBe(true)
    }
  })

  it('tokens.color values come from tokens.json (single source of truth)', () => {
    expect(tokens.color.light).toEqual(tokensJson.color.light)
    expect(tokens.color.dark).toEqual(tokensJson.color.dark)
  })
})

describe('tokens: scales match tokens.json', () => {
  it('exposes breakpoints, space, radius, type and size exactly as in tokens.json', () => {
    expect(tokens.breakpoint).toEqual(tokensJson.breakpoint)
    expect(tokens.space).toEqual(tokensJson.space)
    expect(tokens.radius).toEqual(tokensJson.radius)
    expect(tokens.type).toEqual(tokensJson.type)
    expect(tokens.size).toEqual(tokensJson.size)
    expect(tokens.font).toEqual(tokensJson.font)
    expect(tokens.shadow).toEqual(tokensJson.shadow)
    expect(tokens.motion).toEqual(tokensJson.motion)
  })
})

describe('theme.css: CSS custom properties & Tailwind wiring', () => {
  const cssPath = fileURLToPath(new URL('./theme.css', import.meta.url))
  const css = readFileSync(cssPath, 'utf8')

  const extractBlock = (selector: RegExp): Record<string, string> | null => {
    const re = new RegExp(`${selector.source}\\s*\\{([^}]*)\\}`, 'm')
    const match = css.match(re)
    if (!match) return null
    const body = match[1]!
    const out: Record<string, string> = {}
    for (const line of body.split(';')) {
      const m = line.match(/^\s*--([\w-]+)\s*:\s*(.+?)\s*$/)
      if (m) out[m[1]!] = m[2]!
    }
    return out
  }

  const extractDarkBlock = (): Record<string, string> | null => {
    // Match the dark theme rule (supports both .dark class and [data-theme="dark"])
    const darkRe = /\.dark\s*,\s*\[data-theme="dark"\]\s*\{([^}]*)\}/
    const match = css.match(darkRe)
    if (!match) return null
    const body = match[1]!
    const out: Record<string, string> = {}
    for (const line of body.split(';')) {
      const m = line.match(/^\s*--([\w-]+)\s*:\s*(.+?)\s*$/)
      if (m) out[m[1]!] = m[2]!
    }
    return out
  }

  it('defines all 16 light and dark colour custom properties matching tokens.json', () => {
    const light = extractBlock(/^:root\b/)
    const dark = extractDarkBlock()
    expect(light).not.toBeNull()
    expect(dark).not.toBeNull()

    const names = Object.keys(tokensJson.color.light)
    for (const name of names) {
      const lightHex = light![name]
      const darkHex = dark![name]
      expect(lightHex?.toLowerCase()).toBe(
        tokensJson.color.light[name as keyof typeof tokensJson.color.light].toLowerCase(),
      )
      expect(darkHex?.toLowerCase()).toBe(
        tokensJson.color.dark[name as keyof typeof tokensJson.color.dark].toLowerCase(),
      )
    }
  })

  it('maps all 16 semantic Tailwind colour tokens (--color-<name>: var(--<name>))', () => {
    const themeMatch = css.match(/@theme\s+inline\s*\{([^}]*)\}/)
    expect(themeMatch).not.toBeNull()
    const body = themeMatch![1]!
    for (const name of Object.keys(tokensJson.color.light)) {
      const needle = new RegExp(`--color-${name}\\s*:\\s*var\\(--${name}\\)`)
      expect(body).toMatch(needle)
    }
  })

  it('defines font families containing Source Serif 4 and Inter', () => {
    const theme = css.match(/@theme(?:\s+inline)?\s*\{([^}]*)\}/)
    expect(theme).not.toBeNull()
    const body = theme![1]!
    expect(body).toMatch(/--font-serif\s*:[^;]*Source\s+Serif\s+4/)
    expect(body).toMatch(/--font-sans\s*:[^;]*Inter/)
  })

  it('matches every radius, breakpoint and type scale value in tokens.json (not just key presence)', () => {
    const vars = extractBlock(/@theme\s+inline/)
    expect(vars).not.toBeNull()

    for (const [key, value] of Object.entries(tokensJson.radius)) {
      expect(vars![`radius-${key}`], `radius ${key}`).toBe(`${value}px`)
    }
    for (const [key, value] of Object.entries(tokensJson.breakpoint)) {
      expect(vars![`breakpoint-${key}`], `breakpoint ${key}`).toBe(`${value}px`)
    }
    for (const [key, spec] of Object.entries(tokensJson.type)) {
      const [fontSize, lineHeight] = spec.split('/').map((part) => Number(part.trim()))
      expect(vars![`text-${key}`], `font-size ${key}`).toBe(`${fontSize}px`)
      expect(vars![`text-${key}--line-height`], `line-height ${key}`).toBe(`${lineHeight}px`)
    }
  })

  it('does NOT reference external font URLs (fonts must be bundled offline)', () => {
    expect(css).not.toMatch(/fonts\.googleapis\.com/)
    expect(css).not.toMatch(/fonts\.gstatic\.com/)
    expect(css).not.toMatch(/url\(\s*['"]?https?:/i)
  })
})
