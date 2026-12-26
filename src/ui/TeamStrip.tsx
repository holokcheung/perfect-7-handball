import type { Ref } from 'react'
import type { Spin } from '../engine/types'
import { TeamMark } from './Badge'
import { Fit } from './Fit'
import { kitStyle } from './kit'
import { useWords } from './words'

/**
 * Above the player list: which team the wheel stopped on. It is a small hall floor in the team's colours. The badge stands
 * in the goal area, behind the white line are the name and, below it, the decade. Legends stand between two goal posts.
 * While the wheel turns the strip is empty, but it stays in the page, because the keyboard waits there.
 */
export function TeamStrip({ spin, spinning, ref }: { spin: Spin; spinning: boolean; ref: Ref<HTMLHeadingElement> }) {
  const { t, teamName } = useWords()
  const legends = spin.era === 'legends' && !spinning
  return (
    <h2 ref={ref} tabIndex={-1} className={`team-strip ${legends ? 'is-legends' : ''}`}>
      {!spinning && (
        <span className="strip-floor" style={kitStyle(spin.teamId)}>
          <span className="strip-area"><TeamMark id={spin.teamId} /></span>
          <span className="strip-words">
            <span className="spin-team"><Fit max={115} wrap={false}>{teamName(spin.teamId)}</Fit></span>
            <span className={`spin-era ${legends ? 'spin-legends' : ''}`}>{t.era[spin.era]}</span>
          </span>
        </span>
      )}
    </h2>
  )
}
