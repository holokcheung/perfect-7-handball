import type { ReactNode } from 'react'
import type { Card, Pos } from '../engine/types'
import { Fit } from './Fit'
import { kitStyle } from './kit'
import { whole } from './whole'
import { statsOf, useWords } from './words'

/** Name, positions and numbers of one player. Used in the draft list and on the result. */
export function PlayerRow({ card, open, showNumbers, price, why, note, value }: {
  card: Card
  /** Positions to print strong, because they are still free. */
  open?: Pos[]
  /** Without them nothing says how good he is, and a legend's line would. */
  showNumbers: boolean
  price?: boolean
  /** After the positions: why he can't be picked. */
  why?: string
  /** Instead of the positions: where he played. */
  note?: ReactNode
  /** Overall to print when it isn't the card's own, for example after playing out of position. */
  value?: number
}) {
  const { t, factLang, factShown } = useWords()
  return (
    <>
      <span className="row-who">
        <span className="row-name"><Fit>{card.name}</Fit></span>
        <span className="row-pos">
          {note ?? card.pos.map((p) => <span key={p} className={open && !open.includes(p) ? 'pos-shut' : ''}>{t.posShort[p]}</span>)}
          {why && <span>{whole(why)}</span>}
        </span>
      </span>
      {showNumbers && (
        <span className="row-stats" aria-hidden="true">
          {statsOf(card).map((s) => (
            <span key={s} className="stat"><b>{card[s]}</b><small>{t.stat[s].short}</small></span>
          ))}
        </span>
      )}
      {(showNumbers || price) && (
        <span className="row-end" aria-hidden="true">
          {showNumbers && <b className="row-ovr">{value ?? card.ovr}</b>}
          {price && <span className="coin">{card.price}</span>}
        </span>
      )}
      {/* Nobody has to know a legend's name: a strip of tape in his team's colours says when he played and why he matters. Not in Real Baller. */}
      {showNumbers && card.decade && <span className="row-legend" style={kitStyle(card.teamId)}><span><b>{t.era[card.decade]}</b> <span lang={factLang(card)}>{factShown(card)}</span></span></span>}
    </>
  )
}
