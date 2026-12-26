const JOIN = '\u2060'
const HAN = '\\p{Script=Han}'

/**
 * Keeps together what a line must not end in the middle of. Only for sentences on the screen: shared text goes out without
 * the invisible joiners this puts in.
 * - Safari ends a line between "32-" and "0".
 * - Chinese may break between any two letters. A figure stays with what it counts ("34場", "第3輪"), a small word like 的
 *   never starts a line, and the last line has at least two letters. The dot in 真．高手 stands inside a name.
 */
export const whole = (text: string) => text
  .replace(/(\d-)(?=\d)/g, `$1${JOIN}`)
  .replace(new RegExp(`(\\d)([ \\u2009]?)(?=${HAN})`, 'gu'), (_, digit: string, gap: string) => digit + JOIN + (gap && gap + JOIN))
  .replace(/第(?=\d)|．/g, `$&${JOIN}`)
  .replace(new RegExp(`(${HAN})(?=[的了嗎呢們])`, 'gu'), `$1${JOIN}`)
  .replace(new RegExp(`(${HAN})(?=${HAN}[\\u3001-\\u303F\\uFF01-\\uFF60]*$)`, 'u'), `$1${JOIN}`)
