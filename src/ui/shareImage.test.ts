// @vitest-environment jsdom
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { newDraft, pick, play, pool, POSITIONS, rate, type Kind, type Pool } from '../engine'
import { APP, capital, current, LANG_NAME, LANGS } from '../i18n'
import en from '../i18n/en'
import { loadNames, loadTexts } from '../i18n/load'
import { stretch } from '../i18n/stretch'
import { data } from './data'
import { isHan } from './han'
import { kitOf } from './kit'
import { drawShareImage } from './shareImage'
import { wordsOf } from './words'

/** Width of a letter in the fonts we ship, as a share of the font size. Measured from the font files at weight 900. */
const LETTER: Record<string, number> = {
  'ultra-expanded': 0.89, 'extra-expanded': 0.89, expanded: 0.75, normal: 0.6, 'semi-condensed': 0.53, condensed: 0.46, 'extra-condensed': 0.38, 'ultra-condensed': 0.31,
}

/** A canvas that only remembers where text went, and the colours of the discs. jsdom has none. */
function spy() {
  const texts: { text: string; from: number; to: number; y: number; font: string }[] = []
  let at = { x: 0, y: 0, scale: 1 }
  const discs: { r: number; colour: string }[] = []
  let r = 0
  const c = {
    font: '', textAlign: 'left', fillStyle: '',
    beginPath: () => { r = 0 }, arc: (_x: number, _y: number, radius: number) => { r = radius },
    fill: (path?: unknown) => { if (r && !path) discs.push({ r, colour: c.fillStyle }) },
    measureText: (text: string) => {
      const size = Number(/(\d+)px/.exec(c.font)![1])
      const latin = c.font.includes('Anybody') ? LETTER[c.font.split(' ')[0]!]! : 0.47
      // A Chinese, Japanese or Korean letter is a square, in every cut.
      return { width: [...text].reduce((w, x) => w + size * (isHan(x) ? 1 : latin), 0) }
    },
    save: () => {}, restore: () => { at = { x: 0, y: 0, scale: 1 } },
    translate: (x: number, y: number) => { at = { ...at, x, y } }, scale: (scale: number) => { at = { ...at, scale } },
    fillText: (text: string, x: number, y: number) => {
      const width = c.measureText(text).width * at.scale
      const from = at.x + x - (c.textAlign === 'right' ? width : c.textAlign === 'center' ? width / 2 : 0)
      texts.push({ text, from, to: from + width, y: at.y + y, font: c.font })
    },
  }
  const rest = () => {}
  return { texts, discs, context: new Proxy(c, { get: (t, k) => (k in t ? t[k as keyof typeof t] : rest) }) }
}

const { texts, discs, context } = spy()
beforeAll(() => {
  vi.stubGlobal('Path2D', class {})
  // jsdom has no stylesheet, and the picture takes its families from there.
  document.documentElement.style.setProperty('--display', "'Anybody', 'Seven JP'")
  document.documentElement.style.setProperty('--text', "'Familjen Grotesk', 'Seven JP'")
  Object.defineProperty(document, 'fonts', { value: { load: async () => [], ready: Promise.resolve() } })
  HTMLCanvasElement.prototype.getContext = (() => context) as never
  HTMLCanvasElement.prototype.toBlob = (done) => done(null)
})
beforeEach(() => { texts.length = 0 })

const english = wordsOf(current())
const longer = wordsOf({ ...current(), t: stretch(current().t) })
/** Every other language with its own names, and those with square letters a third longer, too. */
const others = await Promise.all(LANGS.filter((lang) => lang !== 'en').map(async (lang) => ({ lang, t: await loadTexts(lang), names: await loadNames(lang) })))

for (const [language, words] of [
  ['English', english] as const, ['a language that is a third longer', longer] as const,
  ...others.map((o) => [LANG_NAME[o.lang], wordsOf(o)] as const),
  ...others.filter((o) => isHan(LANG_NAME[o.lang])).map((o) => [`${LANG_NAME[o.lang]} that is a third longer`, wordsOf({ ...o, t: stretch(o.t) })] as const),
]) {
  it(`keeps the name of the game and the dare apart, and everything on the picture, in ${language}`, async () => {
    for (const kind of ['nation', 'club'] as Kind[]) for (const from of ['alltime', 'now'] as Pool[]) for (const daily of [undefined, '2027-09-29']) {
      let d = newDraft({ kind, pool: from, style: 'memory', daily }, 'picture', data)
      while (!d.done) {
        const e = pool(d, data).find((x) => x.open.length)!
        d = pick(d, e.card.id, e.open[0]!, data)
      }
      texts.length = 0
      const run = play(d, data)
      await drawShareImage(d, rate(d.picks, data), run, words)
      const name = texts.find((t) => t.text === APP)!
      const dare = texts.find((t) => Object.values(words.t.share.dare).includes(t.text))!
      // Side by side, or one above the other when the language needs the room.
      if (dare.y === name.y - 2) expect(dare.from - name.to, `${name.text} | ${dare.text}`).toBeGreaterThanOrEqual(24)
      else expect(name.y - dare.y, `${name.text} | ${dare.text}`).toBeGreaterThanOrEqual(46)
      const mode = texts.find((t) => t.text === capital(words.played(d), words.t.locale))!
      const record = texts.find((t) => t.text === words.t.record(run))!
      // The figures of the record are about 175 high.
      expect(record.y - 175 - mode.y, mode.text).toBeGreaterThanOrEqual(24)
      for (const t of texts) expect(t.from >= 0 && t.to <= 1080, `${t.text} runs from ${t.from} to ${t.to}`).toBe(true)
      // From about 80% on the letters clot, so a long name gets smaller ones instead. The next cut a canvas knows is 75%.
      for (const t of texts) expect(t.font, t.text).not.toMatch(/(^|extra-|ultra-)condensed/)
      // Without the family behind our own two, a Japanese letter comes from whatever the device has.
      for (const t of texts) expect(t.font, t.text).toContain("'Seven JP'")
      // The wings' names and the floor around them end before the goal area, 6 m from the post at 54 px a metre.
      for (const t of texts.filter((x) => x.y > 452 && x.y < 760 && (x.from === 24 || Math.abs(x.to - 1056) < 1e-6))) {
        const post = t.from === 24 ? 459 - (t.to + 8) : t.from - 8 - 621
        expect(Math.hypot(post, t.y - 28 - 452), t.text).toBeGreaterThanOrEqual(6 * 54)
      }
    }
  })
}

it.each(LANGS)('has the record and its small word next to the grade, and the players of its language, in %s', async (lang) => {
  const t = lang === 'en' ? en : await loadTexts(lang)
  const players = Object.fromEntries(data.cards.map((c) => [c.personId, 'Hans Local']))
  const words = wordsOf({ lang, t, names: { teams: {}, facts: {}, players } })
  let d = newDraft({ kind: 'club', pool: 'alltime', style: 'open' }, 'record', data)
  while (!d.done) {
    const e = pool(d, data).find((x) => x.open.length)!
    d = pick(d, e.card.id, e.open[0]!, data)
  }
  // Two digits on both sides are as wide as it gets.
  const run = { ...play(d, data), w: 21, d: 1, l: 12 }
  await drawShareImage(d, rate(d.picks, data), run, words)
  const record = texts.find((x) => x.text === t.record(run))!
  // The disc with the grade starts at 834.
  expect(record.to).toBeLessThanOrEqual(810)
  if (t.recordWord) {
    const word = texts.find((x) => x.text === t.recordWord)!
    expect(word.y).toBe(record.y)
    expect(word.from).toBeGreaterThan(record.to)
    expect(word.to).toBeLessThanOrEqual(810)
  }
  expect(texts.filter((x) => x.text === 'Hans Local').length).toBe(7)
})

it('has every player in the colours of his own team', async () => {
  let d = newDraft({ kind: 'club', pool: 'alltime', style: 'open' }, 'colours', data)
  while (!d.done) {
    const e = pool(d, data).find((x) => x.open.length)!
    d = pick(d, e.card.id, e.open[0]!, data)
  }
  const kits = POSITIONS.map((p) => kitOf(data.cards.find((c) => c.id === d.picks[p])!.teamId))
  expect(new Set(kits.map((k) => k.main)).size).toBeGreaterThan(1)
  discs.length = 0
  await drawShareImage(d, rate(d.picks, data), play(d, data), english)
  // The ring around the disc, and the disc.
  expect(discs.filter((x) => x.r === 52).map((x) => x.colour)).toEqual(kits.map((k) => k.second))
  expect(discs.filter((x) => x.r === 42).map((x) => x.colour)).toEqual(kits.map((k) => k.main))
})
