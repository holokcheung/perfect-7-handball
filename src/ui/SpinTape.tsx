import { useLayoutEffect, useRef } from 'react'
import { DECADES, type Mode, type Spin } from '../engine/types'
import { HALF, NINE, WIDTH } from './court/geometry'
import { teamsOf } from './data'
import { reduced } from './motion'
import type { Words } from './words'

/** Space between two names on the tape, in metres. */
const GAP = 1.5

export interface Reel {
  /** Teams that run past before the one that stays. None when only the decade changes. */
  passing: string[]
  /** What the tape reads once it has stopped, one for each click of the decade wheel. The last one stays. */
  stops: string[]
  legends: boolean
  /** Milliseconds: before anything moves, for the run, and for each stop. */
  delay: number
  run: number
  tick: number
}
export const lasts = (r: Reel) => r.delay + (r.passing.length ? r.run : 0) + r.stops.length * r.tick

/** What to show on the way to a spin. The engine has long decided where it stops, the rest is only for the eye. */
export function reelTo(spin: Spin, { kind, pool }: Pick<Mode, 'kind' | 'pool'>, { t, teamName, teamWord }: Words, { first = false, sameTeam = false, delay = 0 } = {}): Reel {
  const others = teamsOf(kind, pool).filter((x) => x.id !== spin.teamId)
  const from = [...spin.teamId].reduce((n, c) => n * 31 + c.charCodeAt(0), 7)
  const passing = sameTeam ? [] : Array.from({ length: Math.min(first ? 6 : 4, others.length) }, (_, i) => teamName(others[(from + i) % others.length]!.id))
  const eras = pool === 'alltime' ? [...DECADES.filter((d) => d !== spin.era).slice(0, 2), spin.era] : [spin.era]
  const team = teamWord(spin.teamId)
  return {
    passing,
    stops: eras.map((e) => t.draft.team(team, e)),
    legends: spin.era === 'legends',
    delay,
    ...(sameTeam ? { run: 0, tick: 170 } : first ? { run: 950, tick: 150 } : { run: 560, tick: 110 }),
  }
}

/**
 * The spin: floor tape lies along the 9 m line, and the names of the teams run over it, slower and slower, until one
 * stops at the top of the arc. Then the decade clicks round. A spin onto legends turns the tape over: ink, with yellow letters.
 */
export function SpinTape({ reel, room = 20, onLand }: {
  reel: Reel
  /** Metres of the line a name may cover. On Home the sidelines are off the screen. */
  room?: number
  onLand?: () => void
}) {
  const svg = useRef<SVGSVGElement>(null)
  const land = useRef(onLand)
  land.current = onLand

  useLayoutEffect(() => {
    const el = svg.current
    const line = el?.querySelector('path')
    const ruler = el?.querySelector<SVGTextElement>('.spin-ruler')
    const texts = el ? [...el.querySelectorAll<SVGTextElement>('text:not(.spin-ruler)')] : []
    if (!el || !line || !ruler || !line.getTotalLength) { land.current?.(); return }
    const roll = () => {
      const total = line.getTotalLength()
      const width = (name: string, stretch: number) => {
        ruler.textContent = name
        ruler.style.fontStretch = `${stretch}%`
        return ruler.getComputedTextLength()
      }
      // A very long name gets narrower letters, so it never runs off the floor at the sidelines. The last one also has to
      // fit with its longest decade, and "legends" is longer than "2000s".
      const longest = reel.stops.reduce((a, b) => (width(b, 100) > width(a, 100) ? b : a))
      const wide = [...reel.passing, longest].map((name, i) => {
        let stretch = 100
        while (stretch > 50 && width(name, stretch) > room) stretch -= 10
        texts[i]!.style.fontStretch = `${stretch}%`
        return width(name, stretch)
      })
      // How far each name is behind the first one, from middle to middle.
      const behind = wide.map((_, i) => wide.slice(0, i).reduce((sum, w, j) => sum + w / 2 + GAP + wide[j + 1]! / 2, 0))
      const paths = texts.map((text) => text.querySelector('textPath')!)
      const { stops, passing, legends, delay, run, tick } = reel
      const way = behind.at(-1)!
      const show = (gone: number, stop: number) => {
        paths.forEach((p, i) => p.setAttribute('startOffset', String(total / 2 + gone * way - behind[i]!)))
        // Once it stands still, half a name at the end of the tape would only look cut off.
        texts.forEach((x, i) => { x.style.opacity = gone < 1 || i === texts.length - 1 ? '1' : '0' })
        paths.at(-1)!.textContent = stops[stop]!
        el.classList.toggle('is-legends', legends && stop === stops.length - 1)
      }
      if (reduced()) { show(1, stops.length - 1); land.current?.(); return }
      show(passing.length ? 0 : 1, 0)
      let frame = 0
      let from = 0
      const step = (now: number) => {
        from ||= now
        const t = now - from - delay
        const part = passing.length ? Math.min(Math.max(t / run, 0), 1) : 1
        const stop = Math.floor((t - (passing.length ? run : 0)) / tick)
        show(1 - (1 - part) ** 3, Math.min(Math.max(stop, 0), stops.length - 1))
        if (stop < stops.length) frame = requestAnimationFrame(step)
        else land.current?.()
      }
      frame = requestAnimationFrame(step)
      return () => cancelAnimationFrame(frame)
    }

    // When the app has just been opened the letters may still be on their way. Measured in others, the names would lie on
    // top of each other, so the tape stays empty until then. Asking for the length makes the browser fetch what is missing.
    // `fonts.check` is no help: Safari says yes while it is still loading.
    ruler.textContent = [...reel.passing, ...reel.stops].join('')
    ruler.getComputedTextLength()
    if (document.fonts?.status !== 'loading') return roll()
    let gone = false
    let stop: (() => void) | undefined
    void document.fonts.ready.then(() => { if (!gone) stop = roll() })
    return () => { gone = true; stop?.() }
  }, [reel, room])

  return (
    <svg ref={svg} className="court-lines spin-tape" viewBox={`0 0 ${WIDTH} ${HALF}`} aria-hidden="true">
      <path id="nine-line" d={NINE} />
      {/* Out of sight and not on the line: Safari only counts the letters that stand on a path, and at first none does. */}
      <text className="spin-ruler" />
      {[...reel.passing, reel.stops[0]!].map((name, i) => (
        <text key={i} dy="0.36em" textAnchor="middle"><textPath href="#nine-line" startOffset="-50">{name}</textPath></text>
      ))}
    </svg>
  )
}
