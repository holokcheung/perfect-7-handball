import { useId } from 'react'
import type { Team } from '../engine/types'
import { BADGES, H, LETTERS, PATTERNS, SHAPE, W } from './badges'
import { team } from './data'
import { Flag } from './Flag'
import { FLAGS } from './flags'
import { kitStyle } from './kit'
import { useWords } from './words'

/** How high the letters stand. The pattern begins below them. */
const TOP = 19

/**
 * What stands next to a team's name: our own badge for a club, the flag for a country. Both take the same room.
 * It is for the eye only, the name next to it says it all. `small` is for lines of text: no letters, only the pattern.
 */
export function TeamMark({ id, small = false }: { id: string; small?: boolean }) {
  const t = team(id)
  // Some opponents in the World Championship have a flag, but no players in the game.
  const flag = FLAGS[id]
  if (!t && !flag) return null
  return (
    <span className={`mark ${small ? 'is-small' : ''}`} style={kitStyle(id)} aria-hidden="true">
      {flag ? <Flag id={id} /> : t?.kind === 'club' ? <Badge team={t} small={small} /> : t && <Letters team={t} small={small} />}
    </span>
  )
}

/**
 * A country that no longer exists has no flag here, but its letters, on its colours. When its name is nothing but letters in
 * this language, they are the ones: DDR, not GDR. The small one is a disc like those on the court, because two plain stripes
 * would be the flag of somebody else: red over white is Monaco.
 */
function Letters({ team: t, small }: { team: Team; small: boolean }) {
  const name = useWords().teamName(t.id)
  const letters = /^[A-Z]{2,4}$/.test(name) ? name : t.short
  return small ? <span className="mark-disc" /> : <span className={`mark-flag ${letters.length > 3 ? 'is-long' : ''}`}>{letters}</span>
}

function Badge({ team: t, small }: { team: Team; small: boolean }) {
  const clip = useId()
  const top = small ? 0 : TOP
  return (
    <svg className="badge" viewBox={`0 0 ${W} ${H}`} focusable="false">
      <clipPath id={clip}><path d={SHAPE} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <path className="badge-main" d={SHAPE} />
        <path className="badge-second" d={PATTERNS[BADGES[t.id] ?? 'halves'](top, H - top)} />
        <path className="badge-rim" d={SHAPE} />
      </g>
      {!small && <text x={W / 2} y="15.5" textAnchor="middle">{LETTERS[t.id] ?? t.short}</text>}
    </svg>
  )
}
