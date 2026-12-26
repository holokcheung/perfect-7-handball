import type { CSSProperties } from 'react'
import { POSITIONS, type Draft, type Pos } from '../../engine/types'
import { team } from '../data'
import { Fit } from '../Fit'
import { useWords } from '../words'
import { SPOT } from './geometry'
import { inkOn } from './ink'

interface Props {
  picks: Draft['picks']
  /** What to print on a player's disc. Undefined leaves his position there. */
  number?: (pos: Pos) => number | undefined
  /** Open positions the selected player can take. */
  lit?: Pos[]
  /** What he would be worth there. */
  offer?: (pos: Pos) => number | undefined
  selected?: Pos | null
  /** Positions in the current list filter. */
  marked?: Pos | null
  /** The one that has just changed. */
  fresh?: Pos
  onSpot?: (pos: Pos, on: HTMLElement) => void
  label?: (pos: Pos) => string
}

export function Spots({ picks, number, lit = [], offer, selected, marked, fresh, onSpot, label }: Props) {
  const { t, card, surnames } = useWords()
  const names = surnames(picks)
  return (
    <ul className="spots">
      {/* Goal first, then left to right through the attack: the order of the tab key and screen readers. */}
      {POSITIONS.map((pos, i) => {
        const who = card(picks[pos])
        const colors = who ? team(who.teamId)?.colors : undefined
        const value = lit.includes(pos) ? offer?.(pos) : who ? number?.(pos) : undefined
        const state = [
          who ? 'is-filled' : 'is-open',
          who?.decade && 'is-legend',
          lit.includes(pos) && 'is-lit',
          selected === pos && 'is-selected',
          marked === pos && 'is-marked',
          fresh === pos && 'is-fresh',
        ].filter(Boolean).join(' ')
        const style = {
          '--x': SPOT[pos].x,
          '--y': SPOT[pos].y,
          '--i': i,
          ...(colors && { '--main': colors[0], '--second': colors[1], '--on-main': inkOn(colors[0]) }),
        } as CSSProperties
        // In Chinese the short word is mostly the whole word. Then it stands on the disc or under it, not twice.
        const twice = !who && value === undefined && t.posShort[pos] === t.posName[pos]
        const inside = (
          <>
            <span className={`disc ${value === undefined ? 'is-word' : ''}`}>
              <span>{value ?? t.posShort[pos]}</span>
            </span>
            {/* Surnames, the way it says on a shirt. The list and a screen reader have the whole name. */}
            <span className="spot-name">
              {who ? <Fit min={62}>{names[pos] ?? who.name}</Fit> : !twice && <span className="spot-empty"><Fit min={62}>{t.posName[pos]}</Fit></span>}
            </span>
          </>
        )
        const text = label?.(pos) ?? t.spot(pos, who?.name, value)
        return (
          <li key={pos} className={`spot spot-${pos} ${state}`} style={style}>
            {onSpot
              ? <button type="button" className="spot-in" aria-label={text} aria-pressed={selected === pos || marked === pos} onClick={(e) => onSpot(pos, e.currentTarget)}>{inside}</button>
              : <div className="spot-in"><span className="sr">{text}</span><span aria-hidden="true" className="spot-look">{inside}</span></div>}
          </li>
        )
      })}
    </ul>
  )
}
