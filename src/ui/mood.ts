import { useEffect } from 'react'
import type { Finish, Run } from '../engine/types'
import { statusBar } from '../native'

/**
 * How the hall looks once it is over. The stylesheet turns it into the colours of floor, goal area and lines:
 * yellow floor after a perfect record, yellow lines for a title, lights out for a team that went out.
 */
export type Mood = 'perfect' | 'won' | 'out' | 'plain'

/** Out before the medals. Who loses the final still has silver. */
const OUT: readonly Finish[] = ['group', 'main-round', 'quarter-final', 'fourth']

export const mood = (run: Run): Mood =>
  run.perfect ? 'perfect' : run.finish === 'champion' || run.place === 1 ? 'won' : OUT.includes(run.finish) ? 'out' : 'plain'

/** The browser paints the strip behind the clock in the colour of the page, which the stylesheet knows. */
const strip = () => document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.documentElement).backgroundColor)

/** Light text in the status bar while the lights are out, and around the page the colour that it has. */
export function useStatusBar(now: Mood) {
  useEffect(() => {
    if (now === 'out') statusBar('dark')
    strip()
    return () => { statusBar('light'); strip() }
  }, [now])
}
