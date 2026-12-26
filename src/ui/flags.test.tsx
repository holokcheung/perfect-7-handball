// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { newDraft, pick, play, pool } from '../engine'
import { POSITIONS, type Draft, type Run } from '../engine/types'
import { App } from './App'
import { data, team } from './data'
import { TeamMark } from './Badge'
import { Flag } from './Flag'
import { FLAGS } from './flags'
import { finish, reload } from './store'
import { use, type Lang } from '../i18n'

afterEach(cleanup)
const nations = data.teams.filter((t) => t.kind === 'nation').map((t) => t.id)
const opponents = data.wc.flatMap((g) => g.teams.map((t) => t.id))
const drawn = (id: string) => render(<Flag id={id} />).container.firstElementChild
const mark = (id: string) => render(<TeamMark id={id} />).container.firstElementChild!
/** Countries that no longer exist. */
const GONE = ['URS', 'YUG', 'GDR']

it('has a flag for every country, or its letters if it no longer exists', () => {
  expect(nations.length).toBeGreaterThan(20)
  expect(opponents.length).toBe(32)
  for (const id of new Set([...nations, ...opponents])) {
    const el = mark(id)
    expect(!!el.querySelector('svg.flag'), id).toBe(!GONE.includes(id))
    expect(el.textContent, id).toBe(GONE.includes(id) ? id : '')
    expect(el.getAttribute('aria-hidden'), id).toBe('true')
    cleanup()
  }
  // One that no longer exists can't be an opponent today.
  expect(opponents.filter((id) => GONE.includes(id))).toEqual([])
})

it('writes the letters the name next to them has', async () => {
  const lettersIn = async (lang: Lang) => { await use(lang); const out = GONE.map((id) => mark(id).textContent); cleanup(); return out.join(' ') }
  expect(await lettersIn('en')).toBe('URS YUG GDR')
  expect(await lettersIn('de')).toBe('URS YUG DDR')
  expect(await lettersIn('fr')).toBe('URSS YUG GDR')
  expect(await lettersIn('da')).toBe('URS YUG GDR')
  for (const lang of ['ja', 'ko', 'zh', 'cn'] as const) expect(await lettersIn(lang), lang).toBe('URS YUG GDR')
  await use('en')
})

it('has none that nobody needs, and none for a club', () => {
  expect(Object.keys(FLAGS).filter((id) => !nations.includes(id) && !opponents.includes(id))).toEqual([])
  for (const { id } of data.teams.filter((t) => t.kind === 'club')) expect(drawn(id), id).toBeNull()
  expect(drawn('nobody')).toBeNull()
})

it('keeps them small, and free of anything the page would have to fetch or have only once', () => {
  const source = readFileSync('src/ui/flags/index.ts', 'utf8')
  expect(source.length).toBeLessThan(40_000)
  for (const [id, flag] of Object.entries(FLAGS)) {
    for (const [fill, d] of flag) {
      expect(fill, id).toMatch(/^#([0-9A-F]{3}|[0-9A-F]{6})$/i)
      expect(d, id).toMatch(/^M[-\d.\sa-zA-Z]+$/)
      expect(d, id).not.toMatch(/NaN|undefined/)
    }
  }
  // The licence goes out with the game.
  expect(readFileSync('public/licences.txt', 'utf8').match(/obtaining\s+a\s+copy\s+of\s+this\s+software/g)?.length).toBe(2)
})

const css = ['styles', 'team'].map((f) => readFileSync(`src/ui/${f}.css`, 'utf8').replace(/\/\*.*?\*\//gs, '')).join('')
const inOne = (text: string) => [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, on, what]) => ({ on: on!.trim(), what: what! }))
const rules = inOne(css)

it('never covers, fades, darkens, bends or cuts off a flag, because the law on the one of Hong Kong forbids it', () => {
  const own = rules.filter((r) => /\.flag\b(?!-)/.test(r.on.replace(/:has\([^)]*\)/g, '')))
  expect(own.length).toBeGreaterThan(4)
  for (const r of own) {
    expect(r.what, r.on).not.toMatch(/opacity|filter|clip|mask|animation|transform|radius|blend|overflow/)
    // Always 3:2, so that the field and the flower keep their proportions.
    const [, w, h] = /width: (\d+)px; height: (\d+)px/.exec(r.what) ?? []
    if (w) expect(Number(w) / Number(h), r.on).toBe(1.5)
  }
  // Everything else on the strip opens up like tape. That would cut the flag off for a moment.
  expect(rules.find((r) => r.on === '.strip-floor:has(.flag)')?.what).toContain('animation: none')
  // The shared picture goes out into the world, where nobody knows what happens to it. It has no flags at all.
  expect(readFileSync('src/ui/shareImage.ts', 'utf8')).not.toMatch(/flags?\b/i)
})

describe('in a World Championship', () => {
  const HARM = /(?:^|[;\s])(?:opacity|filter|backdrop-filter|mask[\w-]*|clip-path|mix-blend-mode|transform|rotate|scale)\s*:\s*(?!none|1\s*[;}]?$)/
  const block = (start: string) => new RegExp(`${start}\\s*\\{((?:[^{}]*\\{[^{}]*\\})*)[^{}]*\\}`, 'g')
  const frames = [...css.matchAll(block('@keyframes ([\\w-]+)'))]
  const harmful = frames.filter(([, , steps]) => inOne(steps!).some((r) => HARM.test(r.what))).map(([, name]) => name!)
  // For somebody who wants no motion there is less of everything, so what is left without that part is what counts.
  const plain = inOne(css.replace(block('@keyframes [\\w-]+'), '').replace(block('@media \\(prefers-reduced-motion: reduce\\)'), ''))
    // What only happens under a finger can happen to a flag too. What stands before or behind an element is no part of the flag.
    .flatMap((r) => r.on.split(/,(?![^(]*\))/).map((on) => ({ on: on.trim().replace(/:(hover|active|focus-visible|focus-within|focus)\b/g, ''), what: r.what })))
    .filter((r) => r.on && !r.on.includes('::'))
  const harms = plain.filter((r) => HARM.test(r.what))
  const moves = plain.filter((r) => /animation(-name)?:/.test(r.what))

  /** Every flag on the page as it is, with everything it stands in: a faded row fades its flag too. */
  const watch = (where: string) => {
    const flags = [...document.querySelectorAll('svg.flag')]
    for (const flag of flags) {
      for (let el: Element | null = flag; el; el = el.parentElement) {
        const on = el
        expect(harms.filter((r) => on.matches(r.on)).map((r) => r.on), `${where}: <${el.tagName} class="${el.getAttribute('class')}">`).toEqual([])
        const moved = moves.filter((r) => on.matches(r.on))
        if (moved.some((r) => /animation: none/.test(r.what))) continue
        expect(moved.filter((r) => harmful.some((name) => new RegExp(`\\b${name}\\b`).test(r.what))).map((r) => r.on), `${where}: <${el.tagName} class="${el.getAttribute('class')}">`).toEqual([])
      }
    }
    return flags.length
  }
  /** What is painted, to be compared with the country it should be. */
  const painted = (el: Element | null | undefined) => (el ? [...el.querySelectorAll('path')].map((p) => [p.getAttribute('fill'), p.getAttribute('d')]) : null)
  const inside = (el: Element) => painted(el.querySelector('svg.flag'))

  /** A draft that always takes the best, and goes as the test needs it. */
  const played = (goes: (run: Run) => boolean) => {
    for (let i = 0; i < 300; i++) {
      let draft: Draft = newDraft({ kind: 'nation', pool: 'alltime', style: 'open' }, `flags:${i}`, data)
      while (!draft.done) {
        const entry = pool(draft, data).find((e) => e.open.length > 0)!
        draft = pick(draft, entry.card.id, entry.open[0]!, data)
      }
      const run = play(draft, data)
      if (goes(run)) { finish('free', draft); return { draft, run } }
    }
    throw new Error('no such tournament')
  }
  const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
  const start = (hash: string) => { location.hash = hash; render(<App />) }
  const fresh = () => { localStorage.clear(); reload(); vi.useFakeTimers(); window.scrollTo = () => {} }
  afterEach(() => { cleanup(); vi.useRealTimers(); location.hash = '' })

  it('knows what harms a flag', () => {
    expect(harmful).toEqual(expect.arrayContaining(['lay', 'drop', 'walk-on']))
    expect(harmful).not.toContain('flash')
    expect(harms.length).toBeGreaterThan(4)
    expect(moves.length).toBeGreaterThan(8)
  })

  it.each([
    ['won', (r: Run) => r.finish === 'champion' && !r.perfect],
    ['perfect', (r: Run) => r.perfect],
    ['lost in the final', (r: Run) => r.finish === 'silver'],
    ['lost in the semi-final', (r: Run) => r.matches.at(-1)!.stage === 'bronze'],
    ['out before it', (r: Run) => r.matches.at(-1)!.stage === 'quarter'],
  ])('shows every opponent\'s own flag, whole, from the first match to the last and on the result: %s', (_, goes) => {
    fresh()
    const { draft, run } = played(goes)
    start('#/run')
    press('Play the World Championship')
    const live = new Set<number>()
    let before = ''
    for (let ms = 0; ms < 60_000 && !screen.queryByRole('button', { name: 'See your result' }); ms += 50) {
      act(() => { vi.advanceTimersByTime(50) })
      const rows = [...document.querySelectorAll('.match')]
      // The goals go up many times a second. Only a new row or a new state of one is worth a look.
      const now = rows.map((r) => r.className).join()
      if (now === before) continue
      before = now
      watch(now)
      rows.forEach((row, i) => {
        const known = row.querySelector('.match-who')!.textContent !== ''
        // No name and no flag before the match has begun: it would tell who else has won.
        expect(inside(row), `match ${i + 1}`).toEqual(known ? FLAGS[run.matches[i]!.opponent.id] : null)
        if (row.matches('.is-now')) live.add(i)
      })
    }
    expect([...live]).toEqual(run.matches.map((_, i) => i))
    // The lights have changed, for a cup or for a defeat.
    act(() => { vi.advanceTimersByTime(5000) })
    expect(watch('at the end')).toBe(run.matches.length)

    press('See your result')
    act(() => { vi.advanceTimersByTime(5000) })
    expect(document.querySelector('.result')).toBeTruthy()
    const seven = [...document.querySelectorAll('.seven .row')]
    expect(seven).toHaveLength(7)
    const teamOf = (p: (typeof POSITIONS)[number]) => data.cards.find((c) => c.id === draft.picks[p])!.teamId
    POSITIONS.forEach((p, i) => {
      // A country that no longer exists has its disc there.
      expect(inside(seven[i]!), p).toEqual(FLAGS[teamOf(p)] ?? null)
      expect(!!seven[i]!.querySelector('.mark-disc'), p).toBe(!FLAGS[teamOf(p)])
    })
    expect([...document.querySelectorAll('.result .match')].map(inside)).toEqual(run.matches.map((m) => FLAGS[m.opponent.id]))
    const lines = run.tables.flatMap((t) => t.rows)
    const heads = [...document.querySelectorAll('.tables tbody th')]
    expect(lines.length).toBeGreaterThan(7)
    expect(heads.map(inside)).toEqual(lines.map((r) => (r.you ? null : FLAGS[r.id])))
    watch('on the result')
  })

  it('shows the whole flag on the strip of a draft', () => {
    fresh()
    const draft = Array.from({ length: 100 }, (_, i) => newDraft({ kind: 'nation', pool: 'alltime', style: 'open' }, `strip:${i}`, data)).find((d) => FLAGS[d.spin.teamId] && d.spin.era !== 'legends')!
    localStorage.setItem('perfect-seven', JSON.stringify({ v: 1, drafts: { free: draft } }))
    reload()
    start('#/draft')
    act(() => { vi.advanceTimersByTime(10_000) })
    expect(team(draft.spin.teamId)).toBeTruthy()
    expect(inside(document.querySelector('.team-strip')!)).toEqual(FLAGS[draft.spin.teamId])
    expect(watch('on the strip')).toBe(1)
  })
})
