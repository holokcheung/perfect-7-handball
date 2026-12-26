/*
 * Chinese letters are all as wide as they are high, and our own two fonts have none. Noto Sans HK, cut down to the letters
 * of the game, stands behind them. It has no width axis: where a Latin word gets wider or narrower, a Chinese one gets
 * more or less space between its letters, and then a smaller size. Its letters are never stretched or squeezed.
 */

/** Text with Chinese letters or their full-width marks in it. */
export const isHan = (text: string) => /[\p{Script=Han}\u3001-\u303F\uFF01-\uFF60]/u.test(text)

/** The space between the letters of a word that is set wide, in parts of its size. The fewer letters, the more. */
export const spread = (text: string) => ({ 1: 0, 2: 0.36, 3: 0.2, 4: 0.12 }[[...text].length] ?? 0.05)

/** No Chinese letter is legible below this, in pixels. */
export const SMALLEST = 12

/** The families for a canvas, in the order of the stylesheet. Only text with Chinese letters in it ever gets to the second one. */
export const HAN_FACE = 'Seven HK'
export const HAN_FACES = `"${HAN_FACE}", "PingFang HK", "Noto Sans CJK HK", "Noto Sans CJK TC", "Microsoft JhengHei"`

const JOIN = '\u2060'
/** Keeps a word in one piece at the end of a line. Chinese may break anywhere else, also in the middle of a name. */
export const inOne = (word: string) => (isHan(word) ? [...word].join(JOIN) : word)

/** Two lines of about the same length. They break behind a mark if there is one near the middle, and never in front of one. */
export function halves(text: string): [string, string] | null {
  const letters = [...text]
  if (letters.length < 4) return null
  const middle = letters.length / 2
  const cost = (i: number) => {
    if (i < 2 || letters.length - i < 2 || /[，。：；、？！）」』]/.test(letters[i]!) || /[（「『]/.test(letters[i - 1]!)) return Infinity
    // Digits stay with each other and with what they count.
    if (/\d/.test(letters[i - 1]!)) return Infinity
    return Math.abs(i - middle) - (/[，。：；、？！\s]/.test(letters[i - 1]!) ? 2 : 0)
  }
  const at = letters.map((_, i) => i).reduce((a, b) => (cost(b) < cost(a) ? b : a), 0)
  return cost(at) === Infinity ? null : [letters.slice(0, at).join('').trim(), letters.slice(at).join('').trim()]
}
