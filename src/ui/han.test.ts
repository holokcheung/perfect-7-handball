import { readFileSync } from 'node:fs'
import { brotliDecompressSync } from 'node:zlib'
import { transformWithEsbuild } from 'vite'
import { expect, it } from 'vitest'
import { HTML_LANG, LANG_NAME, LANGS, type Lang } from '../i18n/app'
import en from '../i18n/en'
import { formats } from '../i18n/format'
import { loadTexts } from '../i18n/load'
import { halves, inOne, isHan } from './han'
import { plain, whole } from './whole'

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

const css = read('src/ui/styles.css')
/** The languages whose letters our own two fonts don't have, and the cut font the stylesheet gives them. */
const WIDE = LANGS.filter((l) => isHan(LANG_NAME[l])).map((lang) => {
  // The longest that fits: zh-Hans before zh.
  const rules = [...css.matchAll(/^:root:lang\(([\w-]+)\) \{ --wide: 'Seven (\w+)'/gm)].filter((m) => `${HTML_LANG[lang]}-`.startsWith(`${m[1]}-`))
  const place = rules.sort((x, y) => y[1]!.length - x[1]!.length)[0]?.[2]
  return { lang, place, font: `src/ui/fonts/noto-sans-${place?.toLowerCase()}.woff2` }
})

it.each(WIDE)('has every letter of the game in $lang in its cut font', async ({ lang, font: path }) => {
  const font = lettersOf(path)
  const latin = [...read('src/ui/fonts.css').matchAll(/unicode-range: ([^;]*);/g)].flatMap((m) => m[1]!.split(',').map((r) => {
    const [a, z] = r.trim().slice(2).split('-')
    return [parseInt(a!, 16), parseInt(z ?? a!, 16)] as const
  }))
  expect(latin.length).toBeGreaterThan(10)
  const missing = (text: string) => [...new Set(text)].filter((c) => !/\s/.test(c) && !font.has(c.codePointAt(0)!) && !latin.some(([a, z]) => a <= c.codePointAt(0)! && c.codePointAt(0)! <= z)).join('')

  // Without the comments, which are for translators.
  const { code } = await transformWithEsbuild(read(`src/i18n/${lang}.ts`), `${lang}.ts`, { charset: 'utf8', legalComments: 'none' })
  const { day, date, and, or } = formats((await loadTexts(lang as Exclude<Lang, 'en'>)).locale)
  const days = Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(2028, 0, 1 + i)).toISOString().slice(0, 10))
  const said: Record<string, string> = {
    [`src/i18n/${lang}.ts`]: code,
    [`src/data/${lang}.json`]: read(`src/data/${lang}.json`),
    'the menu of languages': LANG_NAME[lang],
    'dates and lists': days.map((d) => day(d) + date(d)).join('') + and(['1', '2', '3']) + or(['1', '2', '3']),
    ...Object.fromEntries(['privacy', 'support'].map((p) => `public/${lang}/${p}.html`).map((p) => [p, /<main>(.*)<\/main>/s.exec(read(p))![1]!])),
  }
  for (const [where, text] of Object.entries(said)) expect(missing(text), `${where} has letters that the font lacks. Run scripts/make-font.py`).toBe('')
  // The test would notice.
  expect(missing('龘')).toBe('龘')
})

it('gives every language a font of its own that nobody else loads, and keeps it small', () => {
  expect(new Set(WIDE.map((x) => x.place)).size).toBe(WIDE.length)
  for (const { lang, place, font } of WIDE) {
    expect(place, lang).toBeTruthy()
    expect(css.split(`'Seven ${place}'`), lang).toHaveLength(2)
    expect(read('src/ui/fonts.css')).toContain(`url('./fonts/noto-sans-${place!.toLowerCase()}.woff2')`)
    expect(readFileSync(file(font)).length).toBeLessThan(700_000)
  }
  // The families that bring it in are set for these languages only.
  // Twice for all of them, and twice more for Simplified Chinese with its quotes in front.
  expect(css.split('var(--wide)')).toHaveLength(5)
  const rule = /^:root:is\(([^{]*)\) \{\n {2}--display: 'Anybody', var\(--wide\), sans-serif;\n {2}--text: 'Familjen Grotesk', var\(--wide\), /m.exec(css)![1]!
  expect([...rule.matchAll(/:lang\((\w+)\)/g)].map((m) => m[1])).toEqual([...new Set(WIDE.map((x) => HTML_LANG[x.lang].split('-')[0]))])
})

it('draws a curly quote as wide as a letter in Simplified Chinese, and nowhere else', () => {
  const faces = [...read('src/ui/fonts.css').matchAll(/@font-face \{(.*?)\n\}/gs)].map((m) => m[1]!)
  const own = faces.filter((f) => f.includes("'Seven SC Quotes'"))
  expect(own).toHaveLength(1)
  expect(own[0]).toContain('noto-sans-sc.woff2')
  expect(own[0]).toMatch(/unicode-range: U\+201C-201D;/)
  const rule = /^:root:lang\(zh-Hans\) \{\n([^}]*)\}/m.exec(css)![1]!
  expect([...rule.matchAll(/--(\w+): 'Seven SC Quotes', /g)].map((m) => m[1])).toEqual(['display', 'text'])
  expect(css.match(/'Seven SC Quotes'/g)).toHaveLength(2)
  // The rule comes behind the one for all of them, which is as strong.
  expect(css.indexOf("'Seven SC Quotes'")).toBeGreaterThan(css.indexOf("--display: 'Anybody', var(--wide)"))
  for (const { lang, font } of WIDE) for (const c of '“”') expect(lettersOf(font).has(c.codePointAt(0)!), lang + c).toBe(lang === 'cn')
})

it('ships the licence of every font, and names them all', async () => {
  const licences = read('public/licences.txt')
  const fonts = [...new Set([...read('src/ui/fonts.css').matchAll(/url\('[^']*?([\w]+(?:-[a-z]+)*?)(?:-latin[\w-]*)?\.woff2'\)/g)].map((m) => m[1]!))]
  expect(fonts).toHaveLength(2 + WIDE.length)
  for (const lang of LANGS) {
    const { fonts1 } = (lang === 'en' ? en : await loadTexts(lang)).about
    for (const f of fonts) {
      const name = f.split('-').map((w) => (w.length === 2 ? w.toUpperCase() : w[0]!.toUpperCase() + w.slice(1))).join(' ')
      expect(fonts1, lang).toContain(name)
      expect(licences).toContain(`== ${name}, `)
    }
  }
  // Word for word what came with the fonts, with the names it asks for.
  const terms = (text: string) => text.slice(text.indexOf('SIL OPEN FONT LICENSE')).replace(/\s+/g, ' ').trim()
  for (const own of ['node_modules/@fontsource-variable/anybody/LICENSE', 'node_modules/@fontsource-variable/familjen-grotesk/LICENSE', 'src/ui/fonts/LICENSE.txt'].map(read)) {
    expect(licences).toContain(own.split('\n')[0]!.trim())
    expect(terms(licences)).toBe(terms(own))
  }
})

it('tells Chinese, Japanese and Korean from the rest', () => {
  for (const s of ['丹麥', 'HK 選手', '？', '（', 'ゴールキーパー', 'FCバルセロナ', 'くり返す', '덴마크', 'THW 킬']) expect(isHan(s), s).toBe(true)
  for (const s of ['Šego', '9-0', '', '“Ja”']) expect(isHan(s), s).toBe(false)
})

it('keeps names, figures and the last two letters of a Chinese sentence together', () => {
  expect(whole('你有90個金幣選人')).toBe(`你有90${J}個金幣選${J}人`)
  expect(whole('第3輪，贏34 場。')).toBe(`第${J}3${J}輪，贏34\u00A0場。`)
  expect(whole('連贏9場就是冠軍。')).toBe(`連贏9${J}場就是冠${J}軍。`)
  expect(whole('你的球隊，你做得到嗎？')).toBe(`你${J}的球隊，你做得到${J}嗎？`)
  expect(whole('歷代球員、真．高手')).toBe(`歷代球員、真．${J}高${J}手`)
  expect(inOne('梁嵐熹')).toBe(`梁${J}嵐${J}熹`)
  expect(whole('2010年代的丹麥，2000年以前')).toBe(`2010${J}年${J}代${J}的丹麥，2000${J}年${J}以${J}前`)
  // Other languages only keep their scores.
  expect(whole('Hansen won 32-0 in 7 rounds')).toBe(`Hansen won 32-${J}0 in 7 rounds`)
  expect(inOne('Hansen')).toBe('Hansen')
})

it('keeps Japanese words in katakana, counters and the last two letters together', () => {
  /** The pieces a browser may still take apart. */
  const pieces = (text: string) => whole(text).split(new RegExp(`(?<![\\d${J}])(?!${J}|[、。？」])`, 'u')).map((x) => x.replaceAll(J, ''))
  expect(pieces('毎回、ルーレットで決まります。')).toEqual(['毎', '回、', 'ルーレット', 'で', '決', 'ま', 'り', 'ます。'])
  expect(pieces('90コインで7人、7mスロー')).toEqual(['90コイン', 'で', '7人、', '7mスロー'])
  expect(pieces('2010年代')).toEqual(['2010年代'])
  expect(pieces('全勝できますか？')).toEqual(['全', '勝', 'で', 'き', 'ま', 'すか？'])
  // Too long for a narrow column. There it breaks like any other text, and not in front of a small letter.
  expect(whole('ボスニアヘルツェゴビナ')).toBe('ボスニアヘルツェゴビナ')
})

it('breaks a long name between its two words, and nowhere else', () => {
  const halved = (text: string) => whole(text).split('\u200B').map((x) => { expect([...x].filter((_, i) => i % 2).every((c) => c === J), x).toBe(true); return x.replaceAll(J, '') })
  expect(halved('メタロプラスティカ')).toEqual(['メタロ', 'プラスティカ'])
  expect(halved('レドベルグスリッド')).toEqual(['レドベルグ', 'スリッド'])
  expect(halved('メインラウンド')).toEqual(['メイン', 'ラウンド'])
  expect(whole('ユーゴスラビア代表')).not.toContain('\u200B')
  expect(whole('サポートとお問い合わせ')).toMatch(new RegExp(`と\u200B${inOne('お問い合わせ')}$`))
  expect(whole('梅塔洛普拉斯蒂卡')).toBe(`梅塔洛\u200B普拉斯蒂${J}卡`)
})

it('keeps a team, a title and a decade together, and a year apart from what only looks like one', () => {
  for (const word of ['別チーム', '代表チーム', '9戦全勝', '冠军', '冠軍', '冠军杯', '五连冠', '三連冠']) expect(whole(`在${word}的時候`), word).toContain(inOne(word))
  for (const era of ['2000年以降', '2000年以前', '1990年代', '2000年以后']) expect(whole(`在${era}的時候`).replaceAll(J, '|'), era).toContain([...era.slice(4)].join('|'))
  // "以" is also "as" and "with": 1993年 and 以第一名 are two words.
  expect(whole('1993年以第一名')).toBe(`1993${J}年以第一${J}名`)
})

it('gives back the text as it was when somebody copies it from the screen', () => {
  for (const text of ['メインラウンド敗退、9-0', '100 코인으로 일곱 명을 하루 한 번', '第3輪，贏34場。', 'Handball Perfect 7: 32-0']) {
    expect(whole(text)).not.toBe(text)
    expect(plain(whole(text))).toBe(text)
  }
})

it('keeps a Korean figure with its counter, the 7 in the name, an ending behind its quote and the last short word', () => {
  expect(whole('‘역대 선수’에서는')).toBe(`‘역대\u00A0선수’${J}에서는`)
  expect(whole('기회는 하루 한 번')).toBe(`기회는 하루 한\u00A0번`)
  expect(whole('‘현역 선수, 쉬움’을 이 기기에서 두 번 골라요')).toBe(`‘현역\u00A0선수, 쉬움’${J}을 이\u00A0기기에서 두\u00A0번 골라요`)
  expect(whole('100 코인으로 일곱 명을')).toBe(`100\u00A0코인으로 일곱 명을`)
  expect(whole('베스트 7과 Handball Perfect 7')).toBe(`베스트\u00A07${J}과 Handball Perfect\u00A07`)
})

it('halves a Chinese line behind a mark, and never leaves one letter or tears a figure', () => {
  expect(halves('世錦賽冠軍，全部打贏', 'zh')).toEqual(['世錦賽冠軍，', '全部打贏'])
  expect(halves('沙特阿拉伯代表隊', 'zh')).toEqual(['沙特阿拉', '伯代表隊'])
  expect(halves('聯賽第10名完成', 'zh')).toEqual(['聯賽第', '10名完成'])
  expect(halves('你的首发七人', 'cn')).toEqual(['你的', '首发七人'])
  expect(halves('丹麥隊', 'zh')).toBeNull()
  for (const text of ['第2027年世錦賽（男子）', '複賽，八強，四強', '你做得到嗎？試試', '“世锦赛”冠军']) {
    const [a, b] = halves(text, 'zh')!
    expect(a.length > 1 && b.length > 1, text).toBe(true)
    expect(b, text).not.toMatch(/^[，。？）”]/)
  }
})

it('halves a Japanese line between words, and a Korean one at a space', () => {
  for (const [text, halved] of [
    ['メインラウンド敗退', 'メイン|ラウンド敗退'], ['パーフェクトな7人', 'パーフェクトな|7人'], ['世界選手権準優勝', '世界選手権|準優勝'],
    ['ライン＝ネッカー・レーヴェン', 'ライン＝ネッカー・|レーヴェン'], ['同チームの2000年以降', '同チームの|2000年以降'], ['全勝できますか？', '全勝|できますか？'],
  ] as const) expect(halves(text, 'ja')?.join('|')).toBe(halved)
  expect(halves('ゴールキーパー', 'ja')).toBeNull()
  expect(halves('세계선수권 조별리그 탈락', 'ko')).toEqual(['세계선수권', '조별리그 탈락'])
  expect(halves('사우디아라비아', 'ko')).toBeNull()
})
