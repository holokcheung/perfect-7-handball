// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { newDraft, pick, play, pool, rate } from '../engine'
import type { Draft, Style } from '../engine/types'

vi.mock('../data/game.json', async () => ({ default: (await import('../engine/fixture')).fixture }))
vi.mock('./shareImage', () => ({ drawShareImage: async () => new Blob(['picture']) }))

const { App } = await import('./App')
const { reload } = await import('./store')
const { data } = await import('./data')

const KEY = 'perfect-seven'
const saved = () => JSON.parse(localStorage.getItem(KEY)!)
const open = (save: object, at: string) => {
  cleanup()
  localStorage.setItem(KEY, JSON.stringify({ v: 1, ...save }))
  location.hash = at
  reload()
  render(<App />)
  act(() => { document.body.click() })
}
/** A draft whose first spin stops on legends. The engine decides that, so this looks for a seed where it does. */
const onLegends = (style: Style): Draft => {
  for (let i = 0; i < 500; i++) {
    const d = newDraft({ kind: 'nation', pool: 'alltime', style }, `legends-${i}`, data)
    if (d.spin.era === 'legends' && pool(d, data).length > 1) return d
  }
  throw new Error('no legends in 500 spins')
}
const rows = () => within(screen.getByRole('list', { name: /^Players, legends of / })).getAllByRole('button')
const team = (id: string) => data.teams.find((t) => t.id === id)!

beforeEach(() => { localStorage.clear(); window.scrollTo = () => {} })
afterEach(cleanup)

describe.each(['open', 'memory', 'budget'] as const)('a legend spin in %s', (style) => {
  it('says what happened, and who everyone was, except in Real Baller', () => {
    const draft = onLegends(style)
    open({ drafts: { free: draft } }, '#/draft')
    const { name } = team(draft.spin.teamId)
    expect(document.querySelector('.spin-era')!.textContent).toBe('Legends')
    expect(document.querySelector('.legends-say')!.textContent).toContain(name)
    expect(document.querySelector('.legends-say')!.textContent).toMatch(style === 'memory' ? /No hints/ : /who they were/)
    if (style === 'memory') expect(document.querySelector('.panel')!.innerHTML).not.toMatch(/19[789]0s|Made-up/)
    const entries = pool(draft, data)
    expect(rows().length).toBe(entries.length)
    for (const { card } of entries) {
      const row = rows().find((r) => r.getAttribute('aria-label')!.startsWith(`${card.name}, `))!
      const told = style !== 'memory'
      expect(row.querySelector('.row-legend')?.textContent).toBe(told ? `${card.decade} ${card.fact}` : undefined)
      expect(row.getAttribute('aria-label')!.includes(card.decade!)).toBe(told)
      expect(row.getAttribute('aria-label')!.includes(card.fact!)).toBe(told)
      expect(row.querySelectorAll('.row-stats, .row-ovr').length).toBe(style === 'memory' ? 0 : 2)
      expect(/overall/.test(row.getAttribute('aria-label')!)).toBe(style !== 'memory')
    }
  })

  it('has rerolls that say what they do now', () => {
    const draft = onLegends(style)
    open({ drafts: { free: draft } }, '#/draft')
    expect(screen.queryByRole('button', { name: /^New (team|decade)\b(?!'s)/ })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /^New team's legends 1 left/ }))
    act(() => { document.body.click() })
    const other = saved().drafts.free.spin
    expect(other.era).toBe('legends')
    expect(other.teamId).not.toBe(draft.spin.teamId)
  })

  it('goes back to a decade since 2000, where no line says who they were and the usual buttons return', () => {
    const draft = onLegends(style)
    open({ drafts: { free: draft } }, '#/draft')
    const leave = screen.getByRole('button', { name: /^Same team since 2000/ }) as HTMLButtonElement
    if (leave.disabled) return // a team that was gone by 2000
    fireEvent.click(leave)
    act(() => { document.body.click() })
    expect(saved().drafts.free.spin).toMatchObject({ teamId: draft.spin.teamId, era: expect.stringMatching(/^20\d0s$/) })
    expect(document.querySelectorAll('.row-legend, .legends-say').length).toBe(0)
    expect(screen.getByRole('button', { name: /^New team/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: /^New decade/ })).toBeTruthy()
  })
})

it('keeps the line of a legend on the result', () => {
  let d = onLegends('memory')
  while (!d.done) {
    const e = pool(d, data).find((x) => x.open.length)!
    d = pick(d, e.card.id, e.open[0]!, data)
  }
  open({ finished: { free: { draft: d, run: play(d, data), rating: rate(d.picks, data), best: false } } }, '#/result')
  const legends = Object.values(d.picks).map((id) => data.cards.find((c) => c.id === id)!).filter((c) => c.decade)
  expect(legends.length).toBeGreaterThan(0)
  expect([...document.querySelectorAll('.seven .row-legend')].map((x) => x.textContent).sort()).toEqual(legends.map((c) => `${c.decade} ${c.fact}`).sort())
})

describe('saves from before the legends', () => {
  const whole = (): Draft => {
    let d = newDraft({ kind: 'nation', pool: 'alltime', style: 'open' }, 'old', data)
    while (!d.done) {
      const e = pool(d, data).find((x) => x.open.length)!
      d = pick(d, e.card.id, e.open[0]!, data)
    }
    return d
  }
  const home = () => expect(screen.getByRole('button', { name: 'Start draft' })).toBeTruthy()

  it('drops a draft with a decade that is no spin any more', () => {
    const d = newDraft({ kind: 'nation', pool: 'alltime', style: 'open' }, 'old', data)
    open({ drafts: { free: { ...d, spin: { teamId: d.spin.teamId, era: '1990s' } } } }, '#/draft')
    home()
  })

  it('drops a result with a card that is gone, with notes that were sentences, or with tables that had titles', () => {
    const draft = whole()
    const run = play(draft, data)
    const rating = rate(draft.picks, data)
    const good = { draft, run, rating, best: false }
    open({ finished: { free: good } }, '#/result')
    expect(document.querySelector('.result')).toBeTruthy()
    const bad = [
      { ...good, draft: { ...draft, picks: { ...draft.picks, GK: `${draft.spin.teamId}:1980s:gone` } } },
      { ...good, rating: { ...rating, notes: [{ good: true, text: 'Hansen wins you matches on his own' }] } },
      { ...good, run: { ...run, tables: run.tables.map(({ rows }) => ({ title: 'Group A', rows })) } },
      { ...good, run: { ...run, finish: 'gold' } },
      { ...good, run: null },
    ]
    for (const free of bad) {
      open({ finished: { free } }, '#/result')
      expect(document.querySelector('.result')).toBeNull()
      home()
    }
  })

  it('keeps the other things in the same save', () => {
    const draft = whole()
    const run = play(draft, data)
    open({ lang: 'da', settings: { kind: 'club', pool: 'now', style: 'budget' }, best: { 'nation|alltime|open': run, old: { finish: 'gold' } }, drafts: { free: { v: 1, junk: true } } }, '#/')
    home()
    expect((screen.getByRole('radio', { name: 'Clubs' }) as HTMLInputElement).checked).toBe(true)
    fireEvent.click(screen.getByRole('radio', { name: 'Easy' }))
    expect(saved().lang).toBe('da')
    expect(Object.keys(saved().best)).toEqual(['nation|alltime|open'])
  })
})
