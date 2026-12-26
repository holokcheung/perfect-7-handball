import { useSyncExternalStore } from 'react'

export type Screen = 'home' | 'draft' | 'run' | 'result' | 'share' | 'how' | 'about' | 'privacy' | 'support'
/** There can be one ordinary draft and one daily draft on the go at the same time. */
export type Slot = 'free' | 'daily'
export interface Route { screen: Screen; slot: Slot }

const SCREENS: Screen[] = ['draft', 'run', 'result', 'share', 'how', 'about', 'privacy', 'support']

/** Sheets lie on top of another screen, which stays where it is. */
export const under = (s: Screen): Screen => (s === 'share' ? 'result' : s === 'how' || s === 'about' || s === 'privacy' || s === 'support' ? 'home' : s)

export function parse(hash: string): Route {
  const [screen, slot] = hash.replace(/^#\/?/, '').split('/')
  return {
    screen: SCREENS.find((s) => s === screen) ?? 'home',
    slot: slot === 'daily' ? 'daily' : 'free',
  }
}

export const href = (screen: Screen, slot: Slot = 'free') =>
  screen === 'home' ? '#/' : `#/${screen}${slot === 'daily' ? '/daily' : ''}`

/** How many of our own screens lie behind this one, so a close button knows if it can go back. */
let depth = 0

export function go(screen: Screen, slot: Slot = 'free') {
  if (location.hash === href(screen, slot)) return
  depth++
  location.hash = href(screen, slot)
}

/** Swap the current screen, so back never returns to a finished draft. */
export function swap(screen: Screen, slot: Slot = 'free') {
  history.replaceState(null, '', href(screen, slot))
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

/** Closes a sheet. `otherwise` is where to go when it was opened from a link and nothing lies behind it. */
export function back(otherwise: Screen = 'home', slot: Slot = 'free') {
  if (depth > 0) { depth--; history.back() } else swap(otherwise, slot)
}

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => location.hash)
  return parse(hash)
}
