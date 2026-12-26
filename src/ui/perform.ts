import type { Beat } from './matchTempo'

/** How often a score that climbs is drawn. */
const STEP = 50
/** A timer is always a little late. Up to here the next beat makes up for it, or a slow phone would stretch the whole show. */
const SLIP = 200

export interface Stage {
  /** A new beat begins, `show.length` once everything is over. `part` is 0 then and grows while a score moves. */
  see: (at: number, part: number) => void
  /** Once for every beat that is reached, for what can be heard. Not for those that somebody jumped over. */
  begin: (beat: Beat) => void
  over: () => void
}

/**
 * Walks through the beats with one timer. A tab in the background only slows it down: a timer that comes much too late makes
 * its own beat longer and swallows none, so whoever comes back goes on where he was.
 */
export function perform(show: readonly Beat[], { see, begin, over }: Stage) {
  let at = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  const go = (to: number, ms?: number, late = 0) => {
    clearTimeout(timer)
    at = to
    const beat = show[at]
    see(at, 0)
    if (!beat) { over(); return }
    begin(beat)
    const lasts = ms ?? beat.ms
    if (!lasts) { go(at + 1, undefined, late); return }
    const from = performance.now() - (late < SLIP ? late : 0)
    const moves = beat.from[0] !== beat.to[0] || beat.from[1] !== beat.to[1]
    const wait = (gone: number) => {
      timer = setTimeout(() => {
        const now = performance.now() - from
        if (now >= lasts) { go(at + 1, undefined, now - lasts); return }
        if (moves) see(at, now / lasts)
        wait(now)
      }, Math.max(moves ? Math.min(STEP, lasts - gone) : lasts - gone, 0))
    }
    wait(performance.now() - from)
  }
  go(0)
  return {
    stop: () => clearTimeout(timer),
    /** Somewhere else at once. A beat that is reached like that can be given a time of its own. */
    jump: (where: (at: number) => { at: number; ms?: number }) => {
      if (at >= show.length) return
      const to = where(at)
      go(to.at, to.ms)
    },
  }
}
