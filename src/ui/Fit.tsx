import { useLayoutEffect, useRef } from 'react'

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

/** The narrowest cut of the font. Fine for a big team name, hard to read in small print. */
const NARROWEST = 50

/**
 * Text that keeps its size and gives up width instead: it sets the font's width axis so the text fills
 * at most the space it has. When one line would have to go narrower than `min`, it breaks onto a second line.
 * `after` is a small word behind it that keeps its width, so the text gets what is left. When it hangs, it stands outside
 * the text, which is then centred without it.
 */
export function Fit({ children: text, after, hang = false, max = 100, min = 66, wrap = true }: {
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
    const fit = (force = false) => {
      const room = box.clientWidth - (small.current?.offsetWidth ?? 0) * (hang ? 2 : 1)
      if (room <= 0 || (!force && room === last)) return
      last = room
      el.textContent = text
      el.style.transform = el.style.marginRight = ''
      const lines = wrap ? twoLines(text) : null
      if (squeeze(room, lines ? min : NARROWEST)) return
      if (lines) {
        el.replaceChildren(lines[0], document.createElement('br'), lines[1])
        if (squeeze(room, NARROWEST)) return
      }
      // Last resort for one very long word in a very small space.
      const w = at(NARROWEST)
      if (w > room) {
        el.style.transform = `scaleX(${room / w})`
        // Squeezing doesn't move what stands behind it.
        el.style.marginRight = `${room - w}px`
      }
    }
    fit(true)
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => fit())
    ro?.observe(box)
    const again = () => fit(true)
    document.fonts?.addEventListener?.('loadingdone', again)
    return () => { ro?.disconnect(); document.fonts?.removeEventListener?.('loadingdone', again) }
  }, [text, after, hang, max, min, wrap])

  return (
    <span ref={outer} className="fit">
      <span ref={inner} className="fit-in">{text}</span>
      {after && <small ref={small} className={hang ? 'fit-after is-hung' : 'fit-after'}>{after}</small>}
    </span>
  )
}
