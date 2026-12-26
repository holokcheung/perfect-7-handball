import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SPOT } from './court/geometry'

/*
 * Sums over the style sheets, for what only shows on a screen. Heights are shares of the font size, measured in the font
 * files at weight 900, from the top of a line that is as high as the letters are large.
 */
const css = ['styles', 'team'].map((f) => readFileSync(`src/ui/${f}.css`, 'utf8')).join('')
/** One number out of every rule with this start, in the order of the file: phone, low phone, large screen. */
const all = (rule: string, value: string) => [...css.matchAll(new RegExp(`^\\s*${rule.replace(/[.():]/g, '\\$&')} \\{[^}]*?${value}`, 'gm'))].map((m) => Number(m[1]))
const one = (rule: string, value: string) => { const n = all(rule, value); expect(n, rule).toHaveLength(1); return n[0]! }

it('loads every style sheet, the team colours last', () => {
  const sheets = [...readFileSync('src/main.tsx', 'utf8').matchAll(/^import '\.\/ui\/(\w+)\.css'$/gm)].map((m) => m[1])
  expect(sheets).toEqual(['fonts', 'styles', 'team'])
})

describe('between the posts of a legends strip', () => {
  const strips = all('.panel:has(.team-strip.is-legends)', '--strip: (\\d+)px')
  /** The room above the highest and below the lowest letter. The two lines stand in the middle of what the padding leaves. */
  const room = (strip: number, pad: number, gap: number, team: number, legends: number, high: number, low: number) => {
    const free = (strip - pad - gap - team - legends) / 2
    return [pad + free - high * team, free - low * legends] as const
  }
  it('has a value for a phone, a low phone and a large screen', () => expect(strips).toHaveLength(3))

  it.each([0, 1, 2])('there is the same small gap above and below, also for Š and g (%i)', (i) => {
    const size = '[^-]font-size: (\\d+)px'
    const [above, below] = room(strips[i]!, one('.strip-words', 'padding: (\\d+)px'), one('.is-legends .strip-words', 'gap: (\\d+)px'),
      all('.strip-words .spin-team', size)[i]!, all('.strip-words .spin-legends', size)[i]!, 0.096, 0.014)
    expect(above).toBeGreaterThanOrEqual(1)
    expect(below).toBeGreaterThanOrEqual(1)
    expect(Math.abs(above - below)).toBeLessThan(2)
  })
  it.each([0, 1, 2])('and in Chinese, where the letters stand higher in their line (%i)', (i) => {
    const strip = strips[i]!
    const share = 'calc\\(var\\(--strip\\) \\* (\\.\\d+)\\)'
    const [above, below] = room(strip, strip * one(':root:lang(zh) .strip-words', `padding-top: ${share}`), one(':root:lang(zh) .is-legends .strip-words', 'gap: (\\d+)px'),
      strip * one(':root:lang(zh) .is-legends .strip-words .spin-team', `font-size: ${share}`), strip * one(':root:lang(zh) .is-legends .strip-words .spin-legends', `font-size: ${share}`), 0.096, -0.127)
    expect(above).toBeGreaterThanOrEqual(1)
    expect(below).toBeGreaterThanOrEqual(1)
    expect(Math.abs(above - below)).toBeLessThan(2)
  })
})

it('keeps the pivot off the second line of the goalkeeper\'s name on the smallest phone', () => {
  // 320 px for 20 m, and the smallest disc.
  const m = 16
  const disc = 44
  const [, extra] = /\.spot-PV \{ top: clamp\(var\(--m\) \* var\(--y\) - var\(--disc\) \/ 2, var\(--m\) \* ([\d.]+ \+ var\(--disc\) \/ 2 \+ \d+)px, var\(--m\) \* 11\.4 - var\(--disc\) \* 1\.5 - 34px\)/.exec(css)!
  const [y, , px] = extra!.split(' + ')
  expect(Number(y)).toBe(SPOT.GK.y)
  const top = Math.min(Math.max(m * SPOT.PV.y - disc / 2, m * SPOT.GK.y + disc / 2 + Number(px)), m * SPOT.CB.y - disc * 1.5 - 34)
  // The name starts 2 px below the disc. Two lines of 16 px, and the tail of a g.
  expect(top).toBeGreaterThanOrEqual(m * SPOT.GK.y + disc / 2 + 2 + 32 + 0.014 * 16)
})

it('draws the ring of a lit disc inside it, away from the word below', () => {
  expect(css).toMatch(/^\.is-lit \.disc \{[^}]*box-shadow: inset /m)
  expect(css).toMatch(/^\.is-open\.is-marked \.disc \{[^}]*box-shadow: inset /m)
})

it('puts the share buttons under each other when large letters need the width', () => {
  expect(css).toMatch(/^\.share-btns \{[^}]*flex-wrap: wrap/m)
})

it('keeps the rows of the matches as high as they are, whatever is written in them and whichever match is the last', () => {
  // With a basis of its own a row doesn't grow with its flag, and the final and the bronze match share one rule.
  expect(css).toMatch(/^\.run-nation \.match \{ flex: \d+ 0 \d+px;/m)
  expect(css).toMatch(/^\.run-nation :is\(\.match-quarter, \.match-semi\) \{ flex: \d+ 0 \d+px;/m)
  expect(css).toMatch(/^\.run-nation :is\(\.match-final, \.match-bronze\) \{ flex: \d+ 0 \d+px;/m)
})

it('takes the licence of every font along, with the names it asks for', () => {
  const read = (file: string) => readFileSync(file, 'utf8')
  const shipped = read('public/licences-fonts.txt')
  const licences = ['node_modules/@fontsource-variable/anybody/LICENSE', 'node_modules/@fontsource-variable/familjen-grotesk/LICENSE', 'src/ui/fonts/LICENSE.txt'].map(read)
  // Whatever font the page loads has to be one of these.
  expect(new Set([...read('src/ui/fonts.css').matchAll(/font-family: '([^']+)'/g)].map((m) => m[1])).size).toBe(licences.length)
  const terms = (text: string) => text.slice(text.indexOf('PREAMBLE')).replace(/\s+/g, ' ').trim()
  for (const licence of licences) {
    expect(shipped).toContain(licence.split('\n')[0]!.trim())
    expect(terms(shipped)).toBe(terms(licence))
  }
})
