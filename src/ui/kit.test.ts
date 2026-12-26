import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BADGES, LETTERS, PATTERNS } from './badges'
import { data } from './data'
import { NARROWEST } from './Fit'
import { contrast, kit, kitOf, READS } from './kit'

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]
/** What somebody would call the colour. Coarse on purpose: a navy and a bright blue count as the same. */
function name(hex: string): string {
  const [r, g, b] = rgb(hex)
  const [top, low] = [Math.max(r, g, b), Math.min(r, g, b)]
  if (top < 0.15) return 'black'
  if (low > 0.85) return 'white'
  const d = top - low
  const hue = (60 * (top === r ? (g - b) / d + 6 : top === g ? (b - r) / d + 2 : (r - g) / d + 4)) % 360
  return hue < 15 || hue > 320 ? 'red' : hue < 40 ? 'orange' : hue < 65 ? 'yellow' : hue < 170 ? 'green' : hue < 255 ? 'blue' : 'purple'
}

describe.each(data.teams.map((t) => [t.name, t] as const))('the colours of %s', (_, t) => {
  const k = kitOf(t.id)
  it('can be read, and are still the colours of the team', () => {
    expect(contrast(k.main, k.on)).toBeGreaterThanOrEqual(READS)
    expect(k.second).toBe(t.colors[1])
    expect(name(k.main)).toBe(name(t.colors[0]))
    // A shirt only gives way as far as it has to.
    expect(contrast(k.main, t.colors[0])).toBeLessThan(1.15)
  })
  it('stay apart, and the badge stands out on white', () => {
    expect(name(k.main)).not.toBe(name(k.second))
    // Where the two are close, a white line runs between them, and that has to be seen next to at least one of them.
    if (k.seam === '#FFFFFF') expect(Math.max(contrast(k.main, '#FFFFFF'), contrast(k.second, '#FFFFFF'))).toBeGreaterThanOrEqual(3)
    // White on sky blue and on orange is the weakest pair there is.
    else expect(contrast(k.main, k.second)).toBeGreaterThanOrEqual(name(k.second) === 'white' ? 2.4 : 3)
    // The blocks of a goal post never melt into one stripe.
    expect(contrast(k.second, k.post)).toBeGreaterThanOrEqual(2.4)
    expect(contrast(k.rim, '#FFFFFF')).toBeGreaterThanOrEqual(3)
  })
})

it('has the colours we settled on, not those of an older branch', () => {
  const ours = { GDR: ['#FFFFFF', '#1F4FA3'], HUN: ['#CE2939', '#FFFFFF'], SLO: ['#005DA4', '#FFFFFF'], RUS: ['#E00000', '#0039A6'], URS: ['#CC0000', '#FFFFFF'], POR: ['#C8102E', '#046A38'], KOR: ['#CD2E3A', '#FFFFFF'] }
  expect(Object.fromEntries(data.teams.filter((t) => t.id in ours).map((t) => [t.id, t.colors]))).toEqual(ours)
})

it('finds letters for any two colours, also for teams to come', () => {
  const steps = ['00', '33', '66', '99', 'CC', 'FF']
  for (const r of steps) for (const g of steps) for (const b of steps) for (const second of ['#FFFFFF', '#111111', '#808080', '#D4002A']) {
    const k = kit([`#${r}${g}${b}`, second])
    expect(contrast(k.main, k.on), `${r}${g}${b} with ${second}`).toBeGreaterThanOrEqual(READS)
  }
})

describe('the badges', () => {
  const clubs = data.teams.filter((t) => t.kind === 'club')
  it('are there for every club, and for nobody else', () => {
    expect(Object.keys(BADGES).sort()).toEqual(clubs.map((t) => t.id).sort())
  })
  it('never look the same: two clubs with the same colours have two patterns', () => {
    const seen = new Map<string, string>()
    for (const t of clubs) {
      const look = [...t.colors.map(name).sort(), BADGES[t.id]].join(' ')
      expect(seen.get(look), `${t.name}: ${look}`).toBeUndefined()
      seen.set(look, t.name)
    }
  })
  it('have different letters', () => {
    expect(new Set(clubs.map((t) => LETTERS[t.id] ?? t.short)).size).toBe(clubs.length)
  })
  it('do not wear the real pattern of the clubs we know it from', () => {
    const real: Record<string, (keyof typeof PATTERNS)[]> = {
      barcelona: ['stripes', 'pale', 'sides'], porto: ['stripes', 'pale', 'sides'], partizan: ['stripes', 'pale', 'sides'], kiel: ['stripes', 'pale', 'sides'],
      vardar: ['stripes', 'pale', 'sides'], sporting: ['hoops', 'band'], amicitia: ['halves', 'quarters'], psg: ['pale', 'stripes'], zagreb: ['checks', 'quarters'],
      plock: ['stripes', 'pale', 'sides'], lemgo: ['stripes', 'pale', 'sides'], ivry: ['stripes', 'pale', 'sides'], bidasoa: ['stripes', 'sash'], kielce: ['halves'], nantes: ['band', 'sash'],
    }
    for (const [id, patterns] of Object.entries(real)) expect(patterns, id).not.toContain(BADGES[id])
  })
})

it('sets no letters narrower than the narrowest cut', () => {
  const css = ['styles', 'team'].map((f) => readFileSync(`src/ui/${f}.css`, 'utf8')).join('')
  const cuts = [...css.matchAll(/font-stretch: ([\d.]+)%/g)].map((m) => Number(m[1]))
  expect(cuts.length).toBeGreaterThan(5)
  expect(Math.min(...cuts, NARROWEST)).toBe(80)
  // A component can ask for a limit of its own.
  const asked = readdirSync('src/ui', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.tsx') && !f.includes('.test.'))
    .flatMap((f) => [...readFileSync(`src/ui/${f}`, 'utf8').matchAll(/<Fit\b[^>]*?\bmin=\{([^}]+)\}/g)].map((m) => Number(m[1])))
  expect(asked.length).toBeGreaterThan(0)
  for (const min of asked) expect(min).toBeGreaterThanOrEqual(80)
})
