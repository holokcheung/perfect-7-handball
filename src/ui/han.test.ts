import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { brotliDecompressSync } from 'node:zlib'
import { transformWithEsbuild } from 'vite'
import { expect, it } from 'vitest'
import { HTML_LANG, LANG_NAME } from '../i18n/app'
import { formats } from '../i18n/format'
import { halves, inOne, isHan } from './han'
import { whole } from './whole'

const file = (path: string) => new URL(`../../${path}`, import.meta.url)
const read = (path: string) => readFileSync(file(path), 'utf8')
const J = '\u2060'

/** The letters a woff2 file has, read from its cmap table. */
function lettersOf(path: string): Set<number> {
  const b = readFileSync(file(path))
  expect(b.toString('latin1', 0, 4)).toBe('wOF2')
  let at = 48
  const number = () => { let n = 0; for (;;) { const x = b[at++]!; n = n * 128 + (x & 127); if (x < 128) return n } }
  let from = 0
  let cmap = -1
  for (let i = 0; i < b.readUInt16BE(12); i++) {
    const flags = b[at++]!
    const tag = flags & 63
    if (tag === 63) at += 4
    const long = number()
    // glyf and loca (10 and 11) are packed unless they say 3, all others are packed unless they say 0.
    const packed = tag === 10 || tag === 11 ? flags >> 6 !== 3 : flags >> 6 !== 0
    if (tag === 0) cmap = from
    from += packed ? number() : long
  }
  const all = brotliDecompressSync(b.subarray(at, at + b.readUInt32BE(20)))
  const have = new Set<number>()
  for (let i = 0; i < all.readUInt16BE(cmap + 2); i++) {
    const t = cmap + all.readUInt32BE(cmap + 4 + i * 8 + 4)
    if (all.readUInt16BE(t) === 12) {
      for (let g = 0; g < all.readUInt32BE(t + 12); g++) {
        const [a, z] = [all.readUInt32BE(t + 16 + g * 12), all.readUInt32BE(t + 20 + g * 12)]
        for (let c = a; c <= z; c++) have.add(c)
      }
    } else if (all.readUInt16BE(t) === 4) {
      const n = all.readUInt16BE(t + 6)
      for (let s = 0; s < n; s += 2) {
        const [z, a] = [all.readUInt16BE(t + 14 + s), all.readUInt16BE(t + 16 + n + s)]
        for (let c = a; c <= z && c < 0xffff; c++) have.add(c)
      }
    }
  }
  return have
}

it('has every letter of the Chinese game in the cut font', async () => {
  const font = lettersOf('src/ui/fonts/noto-sans-hk.woff2')
  const latin = [...read('src/ui/fonts.css').matchAll(/unicode-range: ([^;]*);/g)].flatMap((m) => m[1]!.split(',').map((r) => {
    const [a, z] = r.trim().slice(2).split('-')
    return [parseInt(a!, 16), parseInt(z ?? a!, 16)] as const
  }))
  expect(latin.length).toBeGreaterThan(10)
  const missing = (text: string) => [...new Set(text)].filter((c) => !/\s/.test(c) && !font.has(c.codePointAt(0)!) && !latin.some(([a, z]) => a <= c.codePointAt(0)! && c.codePointAt(0)! <= z)).join('')

  // Without the comments, which are for translators.
  const { code } = await transformWithEsbuild(read('src/i18n/zh.ts'), 'zh.ts', { charset: 'utf8', legalComments: 'none' })
  const { day, date, and, or } = formats('zh-HK')
  const days = Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(2028, 0, 1 + i)).toISOString().slice(0, 10))
  const pages = existsSync(file('public/zh')) ? readdirSync(file('public/zh')).filter((p) => p.endsWith('.html')) : []
  const said: Record<string, string> = {
    'src/i18n/zh.ts': code,
    'src/data/zh.json': read('src/data/zh.json'),
    'the menu of languages': LANG_NAME.zh,
    'dates and lists': days.map((d) => day(d) + date(d)).join('') + and(['1', '2', '3']) + or(['1', '2', '3']),
    ...Object.fromEntries(pages.map((p) => [`public/zh/${p}`, /<main>(.*)<\/main>/s.exec(read(`public/zh/${p}`))![1]!])),
  }
  for (const [where, text] of Object.entries(said)) expect(missing(text), `${where} has letters that the font lacks. Run scripts/make-font.py`).toBe('')
  // The test would notice.
  expect(missing('龘')).toBe('龘')
})

it('loads the Chinese font in Chinese only, and keeps it small', () => {
  const css = read('src/ui/styles.css')
  expect(css.split(":root:lang(zh) {")[0]).not.toContain('Seven HK')
  expect(/:root:lang\(zh\) \{[^}]*--display: 'Anybody', 'Seven HK', 'PingFang HK'[^}]*--text: 'Familjen Grotesk', 'Seven HK', 'PingFang HK'/.test(css)).toBe(true)
  expect(HTML_LANG.zh.startsWith('zh')).toBe(true)
  expect(readFileSync(file('src/ui/fonts/noto-sans-hk.woff2')).length).toBeLessThan(700_000)
})

it('tells Chinese from the rest', () => {
  for (const s of ['丹麥', 'HK 選手', '？', '（']) expect(isHan(s), s).toBe(true)
  for (const s of ['Šego', '9-0', '', '“Ja”']) expect(isHan(s), s).toBe(false)
})

it('keeps names, figures and the last two letters of a Chinese sentence together', () => {
  expect(whole('你有90個金幣選人')).toBe(`你有90${J}個金幣選${J}人`)
  expect(whole('第3輪，贏34 場。')).toBe(`第${J}3${J}輪，贏34${J} ${J}場。`)
  expect(whole('連贏9場就是冠軍。')).toBe(`連贏9${J}場就是冠${J}軍。`)
  expect(whole('你的球隊，你做得到嗎？')).toBe(`你${J}的球隊，你做得到${J}嗎？`)
  expect(whole('歷代球員、真．高手')).toBe(`歷代球員、真．${J}高${J}手`)
  expect(inOne('梁嵐熹')).toBe(`梁${J}嵐${J}熹`)
  // Other languages only keep their scores.
  expect(whole('Hansen won 32-0 in 7 rounds')).toBe(`Hansen won 32-${J}0 in 7 rounds`)
  expect(inOne('Hansen')).toBe('Hansen')
})

it('halves a Chinese line behind a mark, and never leaves one letter or tears a figure', () => {
  expect(halves('世錦賽冠軍，全部打贏')).toEqual(['世錦賽冠軍，', '全部打贏'])
  expect(halves('沙特阿拉伯代表隊')).toEqual(['沙特阿拉', '伯代表隊'])
  expect(halves('聯賽第10名完成')).toEqual(['聯賽第', '10名完成'])
  expect(halves('丹麥隊')).toBeNull()
  for (const text of ['第2027年世錦賽（男子）', '複賽，八強，四強', '你做得到嗎？試試']) {
    const [a, b] = halves(text)!
    expect(a.length > 1 && b.length > 1, text).toBe(true)
    expect(b, text).not.toMatch(/^[，。？）]/)
  }
})
