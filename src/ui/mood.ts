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

/** Light text in the status bar while the lights are out. */
export function useStatusBar(now: Mood) {
  useEffect(() => {
    if (now === 'out') statusBar('dark')
    return () => statusBar('light')
  }, [now])
}
