import type { Lang } from '../i18n/app'

/*
 * Chinese, Japanese and Korean letters are about as wide as they are high, and our own two fonts have none. A Noto Sans for
 * each language, cut down to the letters of the game, stands behind them. It has no width axis: where a Latin word gets
 * wider or narrower, one of these gets more or less space between its letters, and then a smaller size. Its letters are
 * never stretched or squeezed.
 */

/** Text with Chinese, Japanese or Korean letters or their full-width marks in it. */
export const isHan = (text: string) => /[\p{Script=Han}\p{Script=Hangul}\u3001-\u30FF\uFF01-\uFF60]/u.test(text)

/** The space between the letters of a word that is set wide, in parts of its size. The fewer letters, the more. */
export const spread = (text: string) => ({ 1: 0, 2: 0.36, 3: 0.2, 4: 0.12 }[[...text].length] ?? 0.05)

/** None of these letters is legible below this, in pixels. */
export const SMALLEST = 12

const JOIN = '\u2060'
/** Keeps a word in one piece at the end of a line. Chinese and Japanese may break anywhere else, also in the middle of a name. */
export const inOne = (word: string) => (isHan(word) ? [...word].join(JOIN) : word)

/** Where a language may break a line at all: Korean at a space, Japanese between words, Chinese behind any letter. */
function breaks(text: string, lang: Lang): number[] {
  if (lang === 'ko') return [...text.matchAll(/ /g)].map((m) => m.index + 1)
  // An old browser takes any letter, as in Chinese.
  if (lang === 'ja' && 'Segmenter' in Intl) {
    // Two words that the browser takes for four.
    const inside = [...text.matchAll(/世界選手権|リーグ戦/g)].map((m) => [m.index, m.index + m[0].length] as const)
    return [...new Intl.Segmenter('ja', { granularity: 'word' }).segment(text)]
      // Small words and endings hang on to the word before them.
      .filter((w) => !/^(\p{Script=Hiragana}|から|まで|より|ま[すしせ].*)$/u.test(w.segment) && !inside.some(([a, z]) => w.index > a && w.index < z))
      .map((w) => w.index)
  }
  return [...text.matchAll(/./gsu)].map((m) => m.index)
}

/** Two lines of about the same length. They break behind a mark if there is one near the middle, and never in front of one. */
export function halves(text: string, lang: Lang): [string, string] | null {
  if ([...text].length < 4) return null
  const cost = (i: number) => {
    const [a, b] = [text.slice(0, i).trimEnd(), text.slice(i)]
    if (a.length < 2 || b.length < 2) return Infinity
    // Digits stay with each other and with what they count.
    if (/[（「『“\d]$/.test(text.slice(0, i)) || /^[，。：；、？！）」』”・＝ー〜々ぁぃぅぇぉっゃゅょァィゥェォッャュョ]/.test(b)) return Infinity
    return Math.abs(a.length - b.length) / 2 - (/[，。：；、？！”・＝]$/.test(a) || a.length < i ? 2 : /[はがをにでとのへもやな的]$/.test(a) ? 1 : 0)
  }
  const at = breaks(text, lang).reduce((a, b) => (cost(b) < cost(a) ? b : a), 0)
  return cost(at) === Infinity ? null : [text.slice(0, at).trim(), text.slice(at).trim()]
}
