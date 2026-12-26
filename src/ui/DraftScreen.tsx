import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { canReroll, move, moveTargets, pick, playerRating, pool, reroll, reserve } from '../engine'
import { POSITIONS, type Card, type Draft, type PoolEntry, type Pos } from '../engine/types'
import { haptic } from '../native'
import { Court } from './court/Court'
import { Spots } from './court/Spots'
import { tapping } from './doubleTap'
import { Back, Close, Down } from './Icons'
import { reduced } from './motion'
import { PlayerRow } from './PlayerRow'
import { go, swap, type Slot } from './router'
import { cue, play } from './sound'
import { ends, onSound, SoundButton } from './SoundButton'
import { lasts, reelTo, SpinTape, surprises, type Reel } from './SpinTape'
import { finish, setDraft } from './store'
import { TeamStrip } from './TeamStrip'
import { SPARE } from './tempo'
import { useHush } from './useHush'
import { whole } from './whole'
import { useWords } from './words'

type Sort = 'ovr' | 'att' | 'ply' | 'def' | 'spd' | 'price' | 'name'
type Selected = { card: string } | { placed: Pos } | null

const SORTS: Sort[] = ['ovr', 'att', 'ply', 'def', 'spd', 'name']

const tick = () => play('tick')

const spinKey = (d: Draft) => `${d.history.length}:${d.spin.teamId}:${d.spin.era}`

export function DraftScreen({ draft, slot }: { draft: Draft; slot: Slot }) {
  const words = useWords()
  const { t, data, card, teamWord, factLang, factShown, player } = words
  const w = t.draft
  const [selected, setSelected] = useState<Selected>(null)
  const [filter, setFilter] = useState<Pos | 'all'>('all')
  const [sort, setSort] = useState<Sort>('ovr')
  const [said, say] = useState('')
  // A draft that is opened again shows its spin at once. Only a new spin runs along the line.
  const [landed, setLanded] = useState(() => (draft.order.length || draft.history.length > 1 || reduced() ? draft : null))
  const spinning = !landed || spinKey(landed) !== spinKey(draft)
  /** While the wheel turns, the old list stays where it is. Out of reach, but nothing flickers. */
  const listed = spinning ? landed : draft
  const listRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLHeadingElement>(null)
  const barRef = useRef<HTMLElement>(null)
  useHush()
  /** The row or disc that was selected, for the way back. */
  const origin = useRef<HTMLElement | null>(null)

  const memory = draft.mode.style === 'memory'
  const budget = draft.mode.style === 'budget'
  const legends = listed?.spin.era === 'legends'

  const entries = useMemo(() => (listed ? pool(listed, data) : []), [listed, data])
  const shown = useMemo(() => {
    const some = entries.filter((e) => filter === 'all' || e.card.pos.includes(filter))
    if (!memory && sort !== 'ovr') {
      some.sort((a, b) => (sort === 'name' ? a.card.name.localeCompare(b.card.name, t.locale) : b.card[sort] - a.card[sort]))
    }
    return { free: some.filter((e) => e.open.length), shut: some.filter((e) => !e.open.length) }
  }, [entries, filter, sort, memory, t])

  const chosen = selected && 'card' in selected ? entries.find((e) => e.card.id === selected.card) : undefined
  const placed = selected && 'placed' in selected ? selected.placed : undefined
  const moves = useMemo(() => (placed ? moveTargets(draft, placed, data) : []), [draft, placed, data])
  const lit = chosen ? chosen.open : moves
  const placedCard = placed && card(draft.picks[placed])
  /** His own position first, then the ones he only helps out in. */
  const places = chosen && [...chosen.open].sort((a, b) => chosen.card.pos.indexOf(a) - chosen.card.pos.indexOf(b))

  useEffect(() => {
    if (!selected) return
    // The bar at the bottom makes the list shorter, so keep the chosen row in sight.
    listRef.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView?.({ block: 'nearest' })
    barRef.current?.querySelector<HTMLElement>('.confirm-btns button, .icon-btn')?.focus({ preventScroll: true })
  }, [selected])

  const close = useCallback(() => {
    setSelected(null)
    origin.current?.focus({ preventScroll: true })
  }, [])

  /** What moves on the court on the way to the new spin. */
  const spin = useMemo(() => {
    if (!spinning) return null
    const picked = !!landed && draft.order.length > landed.order.length
    const last = draft.order.at(-1)
    const turn = !landed ? 'first' : picked ? 'picked' : landed.spin.teamId === draft.spin.teamId ? 'era' : 'team'
    return {
      // The disc of the player who was just placed drops in first.
      fresh: picked ? POSITIONS.find((p) => draft.picks[p] === last) : undefined,
      reel: reelTo(draft.spin, draft.mode, words, turn, landed?.spin, draft),
    }
  }, [spinning, landed, draft, words])

  /** The spin that has landed for hand and ear. One that is cut short still lands, but never a second time. */
  const felt = useRef<Reel | null>(null)
  const feel = useCallback((last: boolean) => {
    if (!spin || felt.current === spin.reel) return
    if (last) {
      felt.current = spin.reel
      cue(surprises(spin.reel) ? 'legend' : 'land')
    } else {
      haptic('light')
      play('click')
    }
  }, [spin])
  const land = useCallback(() => {
    feel(true)
    setLanded(draft)
  }, [draft, feel])

  // A finger that comes down while the wheel turns means the spin, even if the wheel stops before it comes up again.
  // Without this it could press a button that wasn't there yet, and a reroll would be gone.
  const early = useRef(false)
  useEffect(() => {
    const down = () => { early.current = spinning }
    const up = (e: MouseEvent) => {
      if (early.current && !spinning && e.detail && !onSound(e)) { e.preventDefault(); e.stopPropagation() }
      early.current = false
    }
    window.addEventListener('pointerdown', down, true)
    window.addEventListener('click', up, true)
    return () => { window.removeEventListener('pointerdown', down, true); window.removeEventListener('click', up, true) }
  }, [spinning])

  useEffect(() => {
    if (!spin) return
    if (reduced()) { land(); return }
    // Any tap or key ends the spin early, and only does that. Only the button for the sound works while it turns.
    const skip = (e: Event) => {
      if (!ends(e)) return
      e.preventDefault()
      e.stopPropagation()
      land()
    }
    window.addEventListener('click', skip, true)
    window.addEventListener('keydown', skip, true)
    // Keeps the game going if the animation never reports back, for example in a hidden tab.
    const late = setTimeout(land, lasts(spin.reel) + SPARE)
    return () => {
      window.removeEventListener('click', skip, true)
      window.removeEventListener('keydown', skip, true)
      clearTimeout(late)
    }
  }, [spin, land])

  // The keyboard goes with the wheel: to the strip while it turns, then to the first player.
  const first = useRef(true)
  /** The spin a screen reader was told last. A player who is moved on the court is no new spin. */
  const told = useRef('')
  useEffect(() => {
    if (spinning) return
    if (told.current !== spinKey(draft)) {
      told.current = spinKey(draft)
      // Behind what was said when he was placed: whoever ends the spin at once would never hear that otherwise.
      const spun = w.spun(draft.round, teamWord(draft.spin.teamId), draft.spin.era)
      say((s) => (s ? `${s} ${spun}` : spun))
    }
    if (!first.current && document.activeElement === stripRef.current) listRef.current?.querySelector<HTMLElement>('button.row')?.focus({ preventScroll: true })
    first.current = false
  }, [spinning, draft, w, teamWord])

  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [close])

  const update = (next: Draft, message: string) => {
    setSelected(null)
    setFilter('all')
    say(message)
    if (next.done) {
      finish(slot, next)
      swap('run', slot)
      return
    }
    setDraft(slot, next)
    stripRef.current?.focus({ preventScroll: true })
    if (listRef.current) listRef.current.scrollTop = 0
  }

  const place = (entry: PoolEntry, pos: Pos) => {
    const next = pick(draft, entry.card.id, pos, data)
    cue('place')
    update(next, next.done ? `${w.placed(entry.card.name, pos)} ${w.complete}` : w.placed(entry.card.name, pos))
  }

  const shift = (from: Pos, to: Pos) => {
    cue('place')
    setDraft(slot, move(draft, from, to, data))
    setSelected(null)
    setFilter('all')
    say(w.moved(to))
  }

  const spinAgain = (wheel: 'team' | 'era') => {
    update(reroll(draft, wheel, data), '')
  }

  const tapSpot = (pos: Pos, on: HTMLElement) => {
    origin.current = on
    if (lit.includes(pos)) {
      if (chosen) place(chosen, pos)
      else if (placed) shift(placed, pos)
      return
    }
    if (draft.picks[pos]) {
      setSelected(placed === pos ? null : { placed: pos })
      return
    }
    setSelected(null)
    setFilter(filter === pos ? 'all' : pos)
  }

  const tapPlayer = (entry: PoolEntry, on: HTMLElement) => {
    origin.current = on
    if (chosen?.card.id === entry.card.id) { setSelected(null); return }
    cue('pick')
    setSelected({ card: entry.card.id })
    say(w.selected(entry.card.name, entry.open))
  }

  /** What a player is worth at a position. Not in Real Baller. */
  const worth = (who: Card | undefined, pos: Pos) => (who && !memory ? playerRating(who, pos) : undefined)
  /** Measured against the number in the list, so a right-hander loses his point on the right side even where he always plays. */
  const cost = (who: Card, pos: Pos) => who.ovr - playerRating(who, pos)

  const spotLabel = (pos: Pos) => {
    const who = card(draft.picks[pos])
    if (lit.includes(pos)) return chosen ? w.spotPlace(chosen.card.name, pos) : w.move[pos]
    if (who) return w.spotTaken(pos, who.name, worth(who, pos))
    return w.spotOpen(pos)
  }

  const keep = useMemo(() => reserve(draft, data), [draft, data])

  return (
    <main className={`draft ${spinning ? 'is-spinning' : ''} ${memory ? 'is-blind' : ''}`}>
      <div className="draft-floor">
        <header className="bar">
          <button type="button" className="icon-btn" aria-label={t.back} onClick={() => go('home')}><Back /></button>
          {/* "第3/7轮" would be read out as a fraction. */}
          <h1 className="bar-title" tabIndex={-1} aria-label={t.daily.going(draft.round)}>{w.round(draft.round)}</h1>
          <p className="bar-end">
            {budget
              ? <><strong>{w.coins(draft.coins)}</strong>{keep > 0 && <span>{w.keep(keep)}</span>}</>
              : <span>{slot === 'daily' ? w.daily : memory ? w.memory : ''}</span>}
          </p>
          <SoundButton />
        </header>
        <Court className="court-draft">
          {spin && <SpinTape reel={spin.reel} onTick={tick} onStop={feel} onLand={land} />}
          <Spots
            picks={draft.picks}
            number={(pos) => worth(card(draft.picks[pos]), pos)}
            lit={lit}
            offer={(pos) => worth(chosen?.card ?? placedCard, pos)}
            fresh={spin?.fresh}
            selected={placed ?? null}
            marked={filter === 'all' ? null : filter}
            onSpot={tapSpot}
            label={spotLabel}
          />
        </Court>
      </div>

      <div className="panel">
        <section className="spin" aria-label={w.spin}>
          <TeamStrip ref={stripRef} spin={draft.spin} spinning={spinning} />
          {/* What these say would give the first spin away. */}
          <div className={`rerolls ${listed ? '' : 'is-waiting'}`}>
            <Reroll wheel="team" draft={listed ?? draft} onClick={() => spinAgain('team')} />
            {draft.mode.pool === 'alltime' && <Reroll wheel="era" draft={listed ?? draft} onClick={() => spinAgain('era')} />}
          </div>
        </section>

        {/* A handful of legends needs no sorting. The menus come back when the court has narrowed the list down. */}
        {(!legends || filter !== 'all') && (
          <div className="tools">
            <label className="pick-list">
              <span className="sr">{w.show}</span>
              <select value={filter} onChange={(e) => { setFilter(e.target.value as Pos | 'all'); setSelected(null) }}>
                <option value="all">{w.all}</option>
                {POSITIONS.map((p) => <option key={p} value={p}>{t.posName[p]}</option>)}
              </select>
              <Down />
            </label>
            {!memory && !legends && (
              <label className="pick-list">
                <span className="sr">{w.sort}</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                  {[...SORTS, ...(budget ? ['price' as const] : [])].map((s) => <option key={s} value={s}>{w.sorts[s]}</option>)}
                </select>
                <Down />
              </label>
            )}
          </div>
        )}

        <div className="players" ref={listRef} inert={spinning}>
          {legends && listed && <p className="legends-say">{whole((memory ? w.legendsMemory : w.legends)(teamWord(listed.spin.teamId)))}</p>}
          <ul aria-label={listed ? w.players(teamWord(listed.spin.teamId), listed.spin.era) : undefined} aria-busy={spinning}>
            {shown.free.map((e) => (
              <li key={e.card.id}>
                <button
                  type="button"
                  className="row"
                  aria-pressed={chosen?.card.id === e.card.id}
                  aria-label={player(e.card, { numbers: !memory, coins: budget })}
                  onClick={(ev) => tapPlayer(e, ev.currentTarget)}
                >
                  <PlayerRow card={e.card} open={e.open} showNumbers={!memory} price={budget} />
                </button>
              </li>
            ))}
            {listed && !shown.free.length && (
              <li className="none">
                <p>{whole(w.nobody(filter === 'all' ? undefined : filter))}</p>
                {filter !== 'all' && <button type="button" className="btn btn-plain" onClick={() => setFilter('all')}>{whole(w.showAll)}</button>}
              </li>
            )}
            {shown.shut.map((e) => (
              <li key={e.card.id} className="row is-shut">
                <PlayerRow card={e.card} showNumbers={!memory} price={budget} why={w.blocked[e.blocked ?? 'no-position']} />
              </li>
            ))}
          </ul>
        </div>

        {chosen && (
          <section ref={barRef} className="confirm" aria-label={chosen.card.name}>
            <p className="confirm-fact">
              <strong>{chosen.card.name}</strong>
              {/* Real Baller says nothing but the name: a fact, a hand or what he loses out of position can all give him away. */}
              {!memory && chosen.card.hand && <span>{w.hand[chosen.card.hand]}</span>}
              {/* A legend's line is right under his name in the list already. */}
              {!memory && !chosen.card.decade && chosen.card.fact && <span className="fact" lang={factLang(chosen.card)}>{factShown(chosen.card)}</span>}
            </p>
            <div className="confirm-btns">
              {places?.map((pos) => (
                <button key={pos} type="button" className="btn btn-main" onClick={() => { if (!tapping()) place(chosen, pos) }}>
                  {whole(w.place[pos])}{!memory && cost(chosen.card, pos) > 0 && <small> {w.cost(cost(chosen.card, pos))}</small>}
                </button>
              ))}
            </div>
            <button type="button" className="icon-btn confirm-x" aria-label={t.close} onClick={close}><Close /></button>
          </section>
        )}
        {placed && placedCard && (
          <section ref={barRef} className="confirm" aria-label={placedCard.name}>
            <p className="confirm-fact">
              <strong>{placedCard.name}</strong>
              <span>{whole(moves.length ? w.canMove : w.cantMove)}</span>
            </p>
            {moves.length > 0 && (
              <div className="confirm-btns">
                {moves.map((pos) => <button key={pos} type="button" className="btn btn-main" onClick={() => shift(placed, pos)}>{whole(w.move[pos])}</button>)}
              </div>
            )}
            <button type="button" className="icon-btn confirm-x" aria-label={t.close} onClick={close}><Close /></button>
          </section>
        )}
      </div>
      <p className="sr" role="status">{said}</p>
    </main>
  )
}

/** Spins one of the wheels again. On a legend spin the same two wheels do something else, so they say something else. */
function Reroll({ wheel, draft, onClick }: { wheel: 'team' | 'era'; draft: Draft; onClick: () => void }) {
  const { t, data } = useWords()
  const w = t.draft
  const left = draft.rerolls[wheel]
  const can = canReroll(draft, wheel, data)
  const legends = draft.spin.era === 'legends'
  // A team that was gone by 2000 has no decade to go to, and a button that never works only raises questions.
  if (legends && wheel === 'era' && left > 0 && !can) return null
  const label = wheel === 'team' ? (legends ? w.newLegends : w.newTeam) : legends ? w.leaveLegends : w.newEra
  return (
    <button type="button" className={`btn btn-plain reroll ${legends ? 'reroll-legends' : ''}`} disabled={!can} onClick={onClick}>
      {whole(label)} <span>{left > 0 && !can ? w.nowhere : w.left(left)}</span>
    </button>
  )
}
