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
  // From the cut fonts: the highest letter of all team names, and the lowest one of the word for a legend.
  const FONTS = { ja: [0.1, -0.156], ko: [0.073, -0.128], zh: [0.096, -0.127], cn: [0.096, -0.123] } as const
  const WIDE = ':root:is(:lang(ja), :lang(ko), :lang(zh))'
  it.each(Object.entries(FONTS).flatMap(([lang, [high, low]]) => [0, 1, 2].map((i) => ({ lang, high, low, i }))))('and in $lang, where the letters stand higher in their line ($i)', ({ high, low, i }) => {
    const strip = strips[i]!
    const share = 'calc\\(var\\(--strip\\) \\* (\\.\\d+)\\)'
    const [above, below] = room(strip, strip * one(`${WIDE} .strip-words`, `padding-top: ${share}`), one(`${WIDE} .is-legends .strip-words`, 'gap: (\\d+)px'),
      strip * one(`${WIDE} .is-legends .strip-words .spin-team`, `font-size: ${share}`), strip * one(`${WIDE} .is-legends .strip-words .spin-legends`, `font-size: ${share}`), high, low)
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

it('has room for the bar and the headline on a page that is zoomed in until it is 260 px wide', () => {
  const narrow = /@media \(max-width: 299px\) \{\n([^]*?)\n\}/.exec(css)![1]!
  // The button for the sound needs the place of the game's name, and the coins the place of what to keep.
  expect(narrow).toContain('.result .bar-end, .draft .bar-end strong + span { display: none; }')
  // Without a width of its own the column is as wide as the headline, and the headline then never gets narrower.
  expect(narrow).toContain('.result-top > div { flex: none; width: 100%; }')
  // The two filters above the list give way to each other, so that the arrow of the second one stays on the page.
  expect(narrow).toMatch(/\.tools > \* \{ min-width: 0; \}/)
})

it('never takes the tape out of the page to hide it: its names would measure 0 and lie on top of each other', () => {
  expect(css).not.toMatch(/\.spin-tape[^{}]*\{[^}]*display: none/)
})

it('keeps the rows of the matches as high as they are, whatever is written in them and whichever match is the last', () => {
  // With a basis of its own a row doesn't grow with its flag, and the final and the bronze match share one rule.
  expect(css).toMatch(/^\.run-nation \.match \{ flex: \d+ 0 \d+px;/m)
  expect(css).toMatch(/^\.run-nation :is\(\.match-quarter, \.match-semi\) \{ flex: \d+ 0 \d+px;/m)
  expect(css).toMatch(/^\.run-nation :is\(\.match-final, \.match-bronze\) \{ flex: \d+ 0 \d+px;/m)
})

it('keeps the words of a match in the middle of its row on a low phone', () => {
  // The line of the grid is only as high as its words. Without this Safari leaves it at the top of a row that has grown.
  expect(css).toMatch(/^\.match \{[^}]* align-items: center; align-content: center;/m)
})

it('gives the whole page the colour of the hall, also behind the clock and below the end', () => {
  for (const [mood, colour] of [['perfect', 'tape'], ['out', 'ink']]) {
    expect(css).toContain(`\n:root:has([data-mood='${mood}']) { --page: var(--${colour}); }\n`)
    expect(css).toContain(`\n[data-mood='${mood}'] { --page: var(--${colour});`)
  }
  expect(css).toMatch(/^html \{ background: var\(--page\);/m)
})

it('leaves room for the island of a phone on its side only where the edge of the screen is', () => {
  const beside = /@media \(min-width: 900px\), \(min-width: 640px\) and \(orientation: landscape\) \{\n([^]*?)\n\}/.exec(css)![1]!
  // The court is on the left and the list on the right. In the middle, where they meet, there is no island.
  expect(beside).toMatch(/\.panel, \.result-panel, \.result-actions \{ --left: 0px; \}/)
  expect(beside).toMatch(/\.draft-floor, \.result-floor \{ --right: 0px; \}/)
})

it('keeps the foot of the matches as high as the large button at the end needs, so that nothing jumps when it comes', () => {
  const foot = one('.run-foot', 'min-height: calc\\((\\d+)px \\+ var\\(--bottom\\)\\)')
  expect(foot).toBe(one('.btn-big', 'min-height: (\\d+)px') + one('.run-foot', 'padding: (\\d+)px') + one('.run-foot', 'padding: \\d+px [^;]*? calc\\((\\d+)px \\+ var\\(--bottom\\)\\)'))
})
