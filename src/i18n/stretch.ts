import type { Texts } from './en'

/*
 * Only for tests and for looking at screens: the same catalogue with every word about 35 per cent longer, which is
 * what German can do to an English layout. To see it in the running dev server, type this in the browser console:
 *   (await import('/src/i18n/index.ts')).pretend((await import('/src/i18n/stretch.ts')).stretch)
 */
const longer = (text: string) => text.replace(/[\p{Script=Han}\p{Script=Hangul}\u3041-\u30FF]+|[\p{Script=Latin}\u00AD]+/gu, (word) => {
  // Chinese, Japanese and Korean get more of their own letters, which the cut font is sure to have.
  if (!/\p{Script=Latin}/u.test(word)) return word + word.slice(0, Math.round(word.length * 0.35 + 0.25))
  if (word.length < 3) return word
  const more = Math.max(1, Math.round(word.length * 0.35 + 0.25))
  return word + (word === word.toUpperCase() ? 'N' : 'nenenenene'.slice(0, more))
})

const deep = (x: unknown): unknown => {
  if (typeof x === 'string') return longer(x)
  if (typeof x === 'function') return (...args: unknown[]) => deep((x as (...a: unknown[]) => unknown)(...args))
  if (Array.isArray(x)) return x.map(deep)
  if (typeof x === 'object' && x !== null) return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'locale' ? v : deep(v)]))
  return x
}
export const stretch = (t: Texts): Texts => ({
  ...(deep(t) as Texts),
  // Two Chinese letters are all a disc has room for, so those stay.
  posShort: Object.fromEntries(Object.entries(t.posShort).map(([k, v]) => [k, /\p{Script=Han}/u.test(v) ? v : `${v}M`])) as Texts['posShort'],
})
