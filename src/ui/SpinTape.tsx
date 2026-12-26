import { useLayoutEffect, useRef } from 'react'
import { poolIndex } from '../engine/lookup'
import { hash } from '../engine/rng'
import type { Draft, Era, Kind, Mode, Pool, Spin } from '../engine/types'
import { HALF, NINE, WIDTH } from './court/geometry'
import { teamsOf } from './data'
import { NARROWEST } from './Fit'
import { isHan } from './han'
import { kitStyle } from './kit'
import { reduced } from './motion'
import { SPIN, type Turn } from './tempo'
import type { Words } from './words'

/** Space between two names on the tape, in metres. */
const GAP = 1.5

type Cut = Partial<Record<'fontStretch' | 'letterSpacing', string>>
/**
 * How a name can be set, from the widest to the narrowest. One that is still too long gets smaller letters. Chinese ones keep
 * their shape and give up the space between them.
 */
const LATIN: Cut[] = [100, 90, NARROWEST].map((s) => ({ fontStretch: `${s}%` }))
const CHINESE: Cut[] = [0.16, 0.1, 0.05, 0].map((gap) => ({ letterSpacing: `${gap}em` }))
const cutsOf = (name: string) => (isHan(name) ? CHINESE : LATIN)
const PLAIN: Cut = { fontStretch: '', letterSpacing: '' }

/** One click of the wheel: what the tape reads now that it stands still, and for how long. */
export interface Stop {
  text: string
  /** The edges of the tape are goal posts. */
  legends: boolean
  ms: number
}

export interface Reel {
  /** The team that stays. The tape puts its colours on. */
  teamId: string
  /** Teams that run past before the one that stays. None when only the decade changes. */
  passing: string[]
  /** One more behind the one that stays. It never arrives, but without it everybody would see which name is the last. */
  behind?: string
  /** First the team, then its decades. The last one stays. */
  stops: Stop[]
  /** Milliseconds: before anything moves, and for the run. */
  before: number
  run: number
}
export const lasts = (r: Reel) => r.before + r.run + r.stops.reduce((sum, s) => sum + s.ms, 0)

/** These are legends, and until the last click nobody could know. */
export const surprises = (r: Reel) => r.stops.at(-1)!.legends && !r.stops[0]!.legends

/**
 * All teams in the order in which they may run past in the nth spin of a draft. It never depends on the team the wheel stops
 * at, otherwise the names would give it away. Two spins in a row take theirs from different halves, so no name comes twice.
 */
function runners(kind: Kind, pool: Pool, seed: string, nth: number) {
  const drawn = (teams: ReturnType<typeof teamsOf>, nth: number) => {
    const at = new Map(teams.map((x) => [x, hash(seed, 'tape', nth, x.id)]))
    return teams.sort((a, b) => at.get(a)! - at.get(b)!)
  }
  const all = drawn(teamsOf(kind, pool), 0)
  return [0, 1].flatMap((half) => drawn(all.filter((_, i) => (i + nth) % 2 === half), nth))
}

/**
 * What to show on the way to a spin. The engine has long decided where it stops, the rest is only for the eye.
 * `had` is the spin before this one. `draft` is what the names on the way are drawn from, the example on Home has none.
 */
export function reelTo(spin: Spin, { kind, pool }: Pick<Mode, 'kind' | 'pool'>, { data, t, teamName, teamWord }: Words, turn: Turn, had?: Spin, draft?: Pick<Draft, 'seed' | 'history'>): Reel {
  const beat = SPIN[turn]
  const legends = spin.era === 'legends'
  const { wrong, right } = legends ? beat.legends : beat
  const seed = draft?.seed ?? ''
  const nth = draft?.history.length ?? 1

  // The wheel goes on from the team they had. When only the decade changes, no name moves.
  const from = turn === 'era' ? undefined : had
  const others = runners(kind, pool, seed, nth).filter((x) => x.id !== spin.teamId && x.id !== from?.teamId)
  const count = Math.min(beat.names[kind], others.length)

  // Only decades the team really has, otherwise the wheel would promise something that can't come.
  const decades = (poolIndex(data, { kind, pool }).eras.get(spin.teamId) ?? []).filter((e) => e !== spin.era && e !== had?.era)
  const near = wrong && decades.length ? decades[hash(seed, 'decade', nth) % decades.length] : undefined

  const at = (era: Era) => t.draft.team(teamWord(spin.teamId), era)
  const name = teamName(spin.teamId)
  const stops: Stop[] = pool === 'now'
    ? [{ text: name, legends: false, ms: beat.today }]
    : [
        turn === 'era' && had
          ? { text: at(had.era), legends: had.era === 'legends', ms: beat.team }
          // A team that only has legends has no wrong decade to show, so its name stands there as long as both would have.
          : { text: name, legends: legends && turn === 'team', ms: beat.team + (legends && !near ? wrong : 0) },
        ...(near ? [{ text: at(near), legends: false, ms: wrong }] : []),
        { text: at(spin.era), legends, ms: right },
      ]
  return {
    teamId: spin.teamId,
    passing: [...(from ? [from.teamId] : []), ...others.slice(0, count).map((x) => x.id)].map((id) => teamName(id)),
    behind: beat.run && others[count] ? teamName(others[count].id) : undefined,
    stops,
    before: beat.before,
    run: beat.run,
  }
}

/**
 * The spin: floor tape lies along the 9 m line, and the names of the teams run over it, slower and slower, until one
 * stops at the top of the arc. The tape is yellow until then, now it wears the colours of that team. The team stands there
 * on its own for a moment, then the decade clicks round, and only then comes the list. On a spin onto legends the edges of
 * the tape turn into goal posts. tempo.ts says how long all of it takes.
 */
export function SpinTape({ reel, room = 20, onTick, onStop, onLand }: {
  reel: Reel
  /** Metres of the line a name may cover. On Home the sidelines are off the screen. */
  room?: number
  /** A name runs over the top of the arc. Not for the one that stays: that is the first onStop. */
  onTick?: () => void
  /** Every click of the wheel once the names stand still, for hand and ear. Not when the tape shows the end at once. */
  onStop?: (last: boolean) => void
  onLand?: () => void
}) {
  const svg = useRef<SVGSVGElement>(null)
  const land = useRef(onLand)
  land.current = onLand
  const click = useRef(onStop)
  click.current = onStop
  const tick = useRef(onTick)
  tick.current = onTick

  useLayoutEffect(() => {
    const el = svg.current
    const line = el?.querySelector('path')
    const ruler = el?.querySelector<SVGTextElement>('.spin-ruler')
    const texts = el ? [...el.querySelectorAll<SVGTextElement>('text:not(.spin-ruler)')] : []
    if (!el || !line || !ruler || !line.getTotalLength) { land.current?.(); return }
    const roll = () => {
      const total = line.getTotalLength()
      const width = (name: string, cut: Cut) => {
        ruler.textContent = name
        Object.assign(ruler.style, PLAIN, cut)
        return ruler.getComputedTextLength()
      }
      // A very long name is set narrower and then smaller, so it never runs off the floor at the sidelines. The last one also
      // has to fit with its longest decade, and "legends" is longer than "2000s".
      const longest = reel.stops.map((s) => s.text).reduce((a, b) => (width(b, cutsOf(b)[0]!) > width(a, cutsOf(a)[0]!) ? b : a))
      const names = [...reel.passing, longest, ...(reel.behind ? [reel.behind] : [])]
      const wide = names.map((name, i) => {
        const cuts = cutsOf(name)
        const cut = cuts.find((c) => width(name, c) <= room) ?? cuts.at(-1)!
        const wide = width(name, cut)
        const size = Math.min(1, room / wide)
        Object.assign(texts[i]!.style, PLAIN, cut, { fontSize: `calc(var(--letters) * ${size})` })
        return wide * size
      })
      // How far each name is behind the first one, from middle to middle.
      const behind = wide.map((_, i) => wide.slice(0, i).reduce((sum, w, j) => sum + w / 2 + GAP + wide[j + 1]! / 2, 0))
      const paths = texts.map((text) => text.querySelector('textPath')!)
      const { stops, passing, before, run } = reel
      const winner = passing.length
      const way = behind[winner]!
      // In per cent, because Chrome measures the line a little shorter for its letters than it says, and the name would hang to the right.
      const show = (gone: number, stop: number) => {
        paths.forEach((p, i) => p.setAttribute('startOffset', `${50 + (100 * (gone * way - behind[i]!)) / total}%`))
        // Once it stands still, half a name at the end of the tape would only look cut off.
        texts.forEach((x, i) => { x.style.opacity = gone < 1 || i === winner ? '1' : '0' })
        paths[winner]!.textContent = stops[stop]!.text
        el.classList.toggle('is-landed', gone === 1)
        // From one team's legends to another's the first stop is legends already, but the names still pass on yellow tape.
        el.classList.toggle('is-legends', gone === 1 && stops[stop]!.legends)
      }
      if (reduced()) { show(1, stops.length - 1); land.current?.(); return }
      show(run ? 0 : 1, 0)
      let frame = 0
      let from = 0
      // When no name moves, the first stop is what stood there already.
      let clicked = run ? -1 : 0
      /** How many names have reached the top of the arc. The first one stands there from the start. */
      let passed = 1
      const step = (now: number) => {
        from ||= now
        const t = now - from - before
        const part = run ? Math.min(Math.max(t / run, 0), 1) : 1
        let stop = 0
        for (let left = t - run; stop < stops.length && left >= stops[stop]!.ms; stop++) left -= stops[stop]!.ms
        // Slows down evenly, so that the last names can still be read.
        const gone = 1 - (1 - part) ** 2
        show(gone, Math.min(stop, stops.length - 1))
        const top = behind.filter((b) => b <= gone * way).length
        if (top > passed && top <= winner) tick.current?.()
        passed = top
        if (stop === stops.length) { land.current?.(); return }
        if (part === 1 && stop > clicked) { clicked = stop; click.current?.(stop === stops.length - 1) }
        frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
      return () => cancelAnimationFrame(frame)
    }

    // When the app has just been opened the letters may still be on their way. Measured in others, the names would lie on
    // top of each other, so the tape stays empty until then. Asking for the length makes the browser fetch what is missing.
    // `fonts.check` is no help: Safari says yes while it is still loading.
    ruler.textContent = [...reel.passing, ...reel.stops.map((s) => s.text), reel.behind].join('')
    ruler.getComputedTextLength()
    if (document.fonts?.status !== 'loading') return roll()
    let gone = false
    let stop: (() => void) | undefined
    void document.fonts.ready.then(() => { if (!gone) stop = roll() })
    return () => { gone = true; stop?.() }
  }, [reel, room])

  return (
    <svg ref={svg} className="court-lines spin-tape" viewBox={`0 0 ${WIDTH} ${HALF}`} aria-hidden="true" style={kitStyle(reel.teamId)}>
      <path id="nine-line" d={NINE} />
      <path className="tape-edge" d={NINE} />
      <path className="tape-in" d={NINE} />
      {/* Out of sight and not on the line: Safari only counts the letters that stand on a path, and at first none does. */}
      <text className="spin-ruler" />
      {[...reel.passing, reel.stops[0]!.text, ...(reel.behind ? [reel.behind] : [])].map((name, i) => (
        <text key={i} dy="0.3em" textAnchor="middle"><textPath href="#nine-line" startOffset="-50">{name}</textPath></text>
      ))}
    </svg>
  )
}
