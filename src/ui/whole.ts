import { current } from '../i18n'
import { inOne, isHan } from './han'

const JOIN = '\u2060'
/** A place where a line may end, inside a long word. */
const BREAK = '\u200B'
/** Instead of a space. Chrome ends a line at a normal one even between two joiners. */
const STAY = '\u00A0'
const HAN = '\\p{Script=Han}'
const KATAKANA = '\\p{Script=Katakana}ー'

/**
 * Keeps together what a line must not end in the middle of. Only for sentences on the screen: shared text goes out without
 * the invisible joiners this puts in.
 * - Safari ends a line between "32-" and "0", and every browser between "Perfect" and "7".
 * - Any browser ends one between "Al-" and "Samahiji". Other names with a hyphen may break there, they can be long.
 * - Chinese and Japanese may break between any two letters, Korean at any space. A figure stays with what it counts ("34場",
 *   "7mスロー", "90 코인"), "2010年代" is one word, and the last line has at least two letters. The dot in 真．高手 stands
 *   inside a name.
 * - A small Chinese word like 的 never starts a line, and a Korean ending stays behind its closing quote.
 * - A foreign word in katakana stays in one piece. A name that is too long for a narrow column breaks between its two parts,
 *   if it is made of two.
 * - Names of fonts and packages, the year behind ©, and the 3 in "Spiel um Platz 3".
 * - Between Chinese letters Safari holds a name with a hyphen together at any price, and puts the comma behind it on the next line.
 *
 * This is all a long text needs. What is only a few lines long goes through `whole`.
 */
export const prose = (text: string) => text
  .replace(/(\d-)(?=\d)|\b[AE]l-(?=\p{Lu})/gu, `$&${JOIN}`)
  .replace(/(Perfect|베스트) 7/g, `$1${STAY}7`)
  .replace(/(©|Noto|Sans|Familjen|Platz) (?=[\dA-Z])/g, `$1${STAY}`)
  .replace(/(country-|flag-)(?=flag|icons)/g, `$1${JOIN}`)
  // A label that a Korean sentence quotes, "this device", "once" and "twice".
  .replace(/‘[\p{Script=Hangul}\d, ]+’|[이내] 기기|[한두] 번/gu, (words) => words.replace(/(?<!,) /g, STAY))
  .replace(/\d年(代|以[前来來上下後后降])|\d+戦全勝|\d+つ|お問い合わせ|([別同]|代表)チーム|冠[军軍]杯?|射手|手球先生|[一二三四五六七八九][连連]冠/g, inOne)
  .replace(new RegExp(`(\\d\\p{Script=Latin}*)( ?)(?=[${HAN}${KATAKANA}\\p{Script=Hangul}])`, 'gu'), (_, figure: string, gap: string) => figure + (gap ? STAY : JOIN))
  .replace(/第(?=\d)|．/g, `$&${JOIN}`)
  .replace(new RegExp(`(${HAN})(?=[的了嗎吗呢們们])`, 'gu'), `$1${JOIN}`)
  .replace(/[’”](?=\p{Script=Hangul})/gu, `$&${JOIN}`)
  .replace(/(?:チャンピオンズ|カップウィナーズ|ヨーロピアン|スウェーデン|ユーゴスラビア)(?=リーグ|カップ)|メイン(?=ラウンド)|プライバシー(?=ポリシー)|メタロ(?=プラスティカ)|レドベルグ(?=スリッド)|グロースヴァル(?=シュタット)|グンマース(?=バッハ)|シュトゥット(?=ガルト)|梅塔洛(?=普拉斯蒂卡)|布加勒斯特(?=迪纳摩)|贝尔格莱德(?=游击)|波特兰(?=圣)|サポートと(?=お)/g, `$&${BREAK}`)
  .replace(new RegExp(`(?<![${KATAKANA}])[${KATAKANA}]{2,8}(?![${KATAKANA}])`, 'gu'), inOne)
  .replace(new RegExp(`([${HAN}\\p{Script=Hiragana}])(?=[${HAN}\\p{Script=Hiragana}][\\u3001-\\u303F\\uFF01-\\uFF60]*$)`, 'u'), `$1${JOIN}`)
  .replace(/ (?=\p{Script=Hangul}[.?!]*$)/u, STAY)
  .replace(/(?<=\p{L})-(?=\p{L})/gu, isHan(text) ? `-${BREAK}` : '-')

/** Where a phrase begins: at a word with what hangs on to it, its endings and small words, the marks behind it and the bracket in front. */
function phrases(text: string): Set<number> {
  const starts = new Set<number>()
  let last = ''
  for (const { segment, index } of new Intl.Segmenter('ja', { granularity: 'word' }).segment(text)) {
    const hangs = /^[、。，．,.）」』！？・々ー]/.test(segment) || (/^\p{Script=Hiragana}+$/u.test(segment) && !/[、。！？]$/.test(last)) || /[（「『\d,.\p{Script=Latin}]$/u.test(last)
    if (!hangs) starts.add(index)
    last = segment
  }
  return starts
}

/** Chrome breaks Japanese between phrases by itself (see the stylesheet). In Safari and Firefox the joiners have to do it. */
const helpless = () => current().lang === 'ja' && 'Segmenter' in Intl && typeof CSS !== 'undefined' && !CSS.supports('word-break', 'auto-phrase')

/** The same for headlines, buttons, facts and notes. In Japanese their lines end between two phrases only. */
export function whole(text: string): string {
  const held = prose(text)
  if (!helpless()) return held
  const starts = phrases(held.replace(/[\u2060\u200B]/g, ''))
  let at = 0
  let out = ''
  for (const c of held) {
    if (c !== JOIN && c !== BREAK) {
      if (at && !starts.has(at) && !/[\s\u2060\u200B]$/.test(out)) out += JOIN
      at += c.length
    }
    out += c
  }
  return out
}

/** The way back, for somebody who selects such a text and copies it. */
export const plain = (text: string) => text.replace(/[\u2060\u200B]/g, '').replaceAll(STAY, ' ')
