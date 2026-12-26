import { useLayoutEffect, useRef } from 'react'
import { current } from '../i18n'
import { halves, isHan, SMALLEST, spread } from './han'

const twoLines = (text: string): [string, string] | null => {
  const words = text.split(' ')
  if (words.length < 2) return null
  let best: [string, string] | null = null
  let width = Infinity
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ')
    const b = words.slice(i).join(' ')
    if (Math.max(a.length, b.length) <= width) { best = [a, b]; width = Math.max(a.length, b.length) }
  }
  return best
}

/** One long word on two lines, in front of the last consonant before a vowel: Karscha-kewitsch, Cauwen-berghs. */
const syllables = (word: string): [string, string] | null => {
  const longer = (at: number) => Math.max(at + 1, word.length - at)
  const cuts = [...word.matchAll(/(?:t?sch|[scpt]h|[^\Waeiouy_\d])(?=[aeiouyäöüåæøáéíóú])/gi)].map((m) => m.index).filter((at) => at > 2 && word.length - at > 2)
  if (!cuts.length) return null
  const at = cuts.reduce((a, b) => (longer(b) < longer(a) ? b : a))
  return [`${word.slice(0, at)}-`, word.slice(at)]
}

/** The narrowest cut in use. The font goes down to 50, but from about here on the letters clot. */
export const NARROWEST = 80
/** One word on one line goes down to this share of its size. A name on the court is 16 px, so to 12. */
const LEAST = 0.75

/**
 * Text that keeps its size and gives up width instead: it sets the font's width axis so the text fills
 * at most the space it has. When one line would have to go narrower than `min`, it breaks onto a second line, and what
 * is still too long after that gets smaller, never narrower. A single word gets a little smaller first, and only breaks,
 * with a hyphen, when it would be hard to read otherwise.
 * `after` is a small word behind it that keeps its width, so the text gets what is left. When it hangs, it stands outside
 * the text, which is then centred without it.
 *
 * Chinese, Japanese and Korean have no width axis. A `max` above 100 opens it up with space between the letters. When that is used up, only the
 * figures in it get narrower, and then it gets smaller, on two lines before it gets much smaller.
 */
export function Fit({ children: text, after, hang = false, max = 100, min = NARROWEST, wrap = true }: {
  children: string
  after?: string
  hang?: boolean
  max?: number
  min?: number
  wrap?: boolean
}) {
  const outer = useRef<HTMLSpanElement>(null)
  const small = useRef<HTMLElement>(null)
  const inner = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const box = outer.current
    const el = inner.current
    if (!box || !el) return
    let last = -1
    const at = (stretch: number) => { el.style.fontStretch = `${stretch}%`; return el.getBoundingClientRect().width }
    const squeeze = (room: number, least: number) => {
      const wide = at(max)
      if (wide <= room) return true
      const narrow = at(least)
      if (narrow > room) return false
      // Width is close to linear along the axis. Step down if the estimate is a hair too wide.
      let s = Math.floor(least + ((max - least) * (room - narrow)) / (wide - narrow))
      while (s > least && at(s) > room) s -= 2
      at(Math.max(s, least))
      return true
    }
    const space = (room: number) => {
      const size = parseFloat(getComputedStyle(el).fontSize)
      const letters = [...text].length
      // The browser puts the space behind the last letter, too. It must not push the word out of the middle.
      const opened = (gap: number) => {
        el.style.letterSpacing = gap ? `${gap}em` : ''
        el.style.marginRight = gap ? `${-gap}em` : ''
        return at(max) - gap * size
      }
      const wide = max > 100 ? spread(text) : 0
      if (opened(wide) <= room) return
      const plain = opened(0)
      if (plain <= room) { opened(Math.floor((100 * (room - plain)) / (size * Math.max(letters - 1, 1))) / 100); return }
      if (squeeze(room, Math.min(min, max))) return
      const shrink = (w: number) => Math.max(SMALLEST, Math.floor((10 * size * room) / w) / 10)
      const lines = wrap && shrink(at(Math.min(min, max))) < size * 0.8 ? halves(text, current().lang) : null
      if (lines) el.replaceChildren(lines[0], document.createElement('br'), lines[1])
      const w = el.getBoundingClientRect().width
      if (w > room) el.style.fontSize = `${shrink(w)}px`
    }
    const fit = (force = false) => {
      const room = box.clientWidth - Math.ceil(small.current?.getBoundingClientRect().width ?? 0) * (hang ? 2 : 1)
      if (room <= 0 || (!force && room === last)) return
      last = room
      el.textContent = text
      Object.assign(el.style, { marginRight: '', letterSpacing: '', fontSize: '' })
      if (isHan(text)) return space(room)
      let lines = wrap ? twoLines(text) : null
      if (squeeze(room, lines ? min : NARROWEST)) return
      if (!lines && wrap && room < at(NARROWEST) * LEAST) lines = syllables(text)
      if (lines) {
        el.replaceChildren(lines[0], document.createElement('br'), lines[1])
        if (squeeze(room, NARROWEST)) return
      }
      const w = at(NARROWEST)
      if (w > room) el.style.fontSize = `${Math.floor((100 * room) / w) / 100}em`
    }
    fit(true)
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => fit())
    ro?.observe(box)
    // Safari says when a font begins to load, but never that it is done. `ready` is a new promise each time.
    const fonts = document.fonts
    let gone = false
    const again = () => { if (!gone) fit(true) }
    const soon = () => void fonts.ready.then(again)
    fonts?.addEventListener?.('loadingdone', again)
    fonts?.addEventListener?.('loading', soon)
    return () => {
      gone = true
      ro?.disconnect()
      fonts?.removeEventListener?.('loadingdone', again)
      fonts?.removeEventListener?.('loading', soon)
    }
  }, [text, after, hang, max, min, wrap])

  return (
    <span ref={outer} className="fit">
      <span ref={inner} className="fit-in">{text}</span>
      {after && <small ref={small} className={hang ? 'fit-after is-hung' : 'fit-after'}>{after}</small>}
    </span>
  )
}
