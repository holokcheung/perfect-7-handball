// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LANGS, use } from '../i18n'
import { loadNames, loadTexts } from '../i18n/load'
import { data } from './data'
import { About, HowTo } from './Info'
import { plain, prose, whole } from './whole'

const JOIN = '\u2060'
/** The pieces between which a line may end. */
const pieces = (text: string) => text.split(new RegExp(`(?<!${JOIN})(?!${JOIN})`, 'u')).map((x) => x.replaceAll(JOIN, ''))
/** Safari and Firefox can't break Japanese between phrases by themselves. Chrome can. */
const browser = (phrases: boolean) => vi.stubGlobal('CSS', { supports: (what: string, how: string) => what === 'word-break' && how === 'auto-phrase' && phrases })

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
})
afterEach(async () => { cleanup(); vi.unstubAllGlobals(); await use('en') })

describe('a Japanese line in a browser that knows no phrases', () => {
  beforeEach(async () => { browser(false); await use('ja') })

  it('ends behind a word and what hangs on to it, never inside', async () => {
    expect(pieces(whole((await loadTexts('ja')).daily.play))).toEqual(['今日の', 'ドラフトに', '挑戦'])
    expect(pieces(whole((await loadTexts('ja')).daily.title))).toEqual(['今日の', 'ドラフト'])
    expect(pieces(whole('1999年世界最優秀選手（当時バルセロナ）')).join('|')).toMatch(/^1999年\|.*選手\|（当時\|バルセロナ）$/)
    expect(pieces(whole('FCバルセロナの選手'))).toEqual(['FCバルセロナの', '選手'])
    // What begins behind a mark is a word of its own.
    expect(pieces(whole('優勝へ、この選手'))).toEqual(['優勝へ、', 'この', '選手'])
  })

  it('has every line about a legend in pieces that make sense', async () => {
    const { facts } = await loadNames('ja')
    const lines = data.cards.filter((c) => c.decade).map((c) => facts[c.fact!]!)
    expect(lines.length).toBeGreaterThan(100)
    for (const line of lines) {
      const parts = pieces(whole(line))
      expect(parts.length, line).toBeGreaterThan(1)
      for (const [i, part] of parts.entries()) {
        expect(part, line).not.toMatch(/^[、。）」』！？・ー々ぁぃぅぇぉっゃゅょァィゥェォッャュョ]/)
        expect(part, line).not.toMatch(/[（「『]$/)
        if (i < parts.length - 1) expect(part, line).not.toMatch(/\d$/)
      }
      expect(plain(whole(line))).toBe(line)
    }
  })

  it('is still set like a book when it is a long text', () => {
    expect(pieces(prose('優勝をめざす')).length).toBeGreaterThan(pieces(whole('優勝をめざす')).length)
  })
})

it('leaves Japanese to a browser that knows its phrases, and every other language alone', async () => {
  const text = '優勝をめざす選手'
  browser(true)
  await use('ja')
  expect(whole(text)).toBe(prose(text))
  browser(false)
  await use('zh')
  expect(whole('世錦賽冠軍，全部打贏')).toBe(prose('世錦賽冠軍，全部打贏'))
})

it('keeps an opening quote with its words in Korean, which Safari only does inside an element', async () => {
  await use('ko')
  const t = await loadTexts('ko')
  const { container } = render(<HowTo />)
  const quoted = [t.how.step1, t.how.rerolls, t.how.legends1, t.how.legends2, t.how.matches3].flatMap((x) => x.match(/‘[^’]+’/g) ?? [])
  expect(quoted.length).toBeGreaterThan(6)
  expect([...container.querySelectorAll('.one')].map((x) => plain(x.textContent!))).toEqual(quoted)
  expect(plain(container.textContent!)).toContain(t.how.legends2)
  // The steps are flex boxes, where the quote would be a column of its own.
  expect([...container.querySelectorAll('.steps li')].map((li) => li.childNodes.length)).toEqual([1, 1, 1])
})

it('says word for word what the catalogue says, in every language', async () => {
  for (const lang of LANGS) {
    await use(lang)
    const { container, unmount } = render(<About />)
    const { about } = lang === 'en' ? (await import('../i18n/en')).default : await loadTexts(lang)
    expect(plain(container.textContent!), lang).toContain(about.sources1.replaceAll('\u00A0', ' '))
    unmount()
  }
})

it('keeps a place with its number, a Chinese title in one piece, and lets a line end behind a hyphen', () => {
  expect(whole('Spiel um Platz 3')).toBe('Spiel um Platz\u00A03')
  expect(whole('1983年東德手球先生')).toContain([...'手球先生'].join(JOIN))
  // Safari would rather put the comma at the start of the next line.
  expect(whole('SG Wallau-Massenheim，2000年代')).toContain('Wallau-\u200BMassenheim')
  expect(whole('Al-Samahiji，2020年代')).toContain(`Al-${JOIN}Samahiji`)
  expect(whole('SG Wallau-Massenheim, 2000s')).toBe('SG Wallau-Massenheim, 2000s')
})
