import tokensJson from '../../docs/design/tokens.json'

type ColorTheme = Record<string, string>
type Palette = { light: ColorTheme; dark: ColorTheme }

export type ThemeName = 'light' | 'dark'

export const tokens = {
  color: tokensJson.color as Palette,
  font: tokensJson.font,
  type: tokensJson.type,
  space: tokensJson.space,
  radius: tokensJson.radius,
  shadow: tokensJson.shadow,
  motion: tokensJson.motion,
  size: tokensJson.size,
  breakpoint: tokensJson.breakpoint,
}

const parseHex = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '')
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ]
}

const linearize = (channel: number): number => {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

const relativeLuminance = (hex: string): number => {
  const [r, g, b] = parseHex(hex)
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b)
}

export const contrastRatio = (hexA: string, hexB: string): number => {
  const a = relativeLuminance(hexA)
  const b = relativeLuminance(hexB)
  const [max, min] = a > b ? [a, b] : [b, a]
  return (max + 0.05) / (min + 0.05)
}

export const isContrastAccessible = (
  foreground: string,
  background: string,
  minRatio = 4.5,
): boolean => contrastRatio(foreground, background) >= minRatio

export interface ContrastFailure {
  theme: ThemeName
  foreground: string
  background: string
  ratio: number
}

export const TEXT_BACKGROUND_PAIRS: ReadonlyArray<readonly [string, string]> = [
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

export const findContrastFailures = (
  palette: Palette = tokens.color,
): ContrastFailure[] => {
  const failures: ContrastFailure[] = []
  for (const theme of ['light', 'dark'] as const) {
    const colors = palette[theme]
    for (const [fg, bg] of TEXT_BACKGROUND_PAIRS) {
      const fgHex = colors[fg]
      const bgHex = colors[bg]
      if (fgHex === undefined || bgHex === undefined) {
        throw new Error(`Unknown colour token in contrast pair for ${theme}: ${fg} on ${bg}`)
      }
      const ratio = contrastRatio(fgHex, bgHex)
      if (ratio < 4.5) {
        failures.push({ theme, foreground: fg, background: bg, ratio })
      }
    }
  }
  return failures
}
