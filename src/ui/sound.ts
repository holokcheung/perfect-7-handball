import { haptic } from '../native'
import { fill, make, makeNoise, mixer, type Stock, type Take } from './soundRecipes'
import { setSound, soundOn, useSave } from './store'

/*
 * The only file that plays anything. Three rules: nothing before the first tap, what can't play in time is dropped and never
 * played later, and no error ever gets out. The game doesn't wait for a sound and doesn't know whether one was heard.
 */

export type Sound =
  | 'tick' | 'click' | 'land' | 'legend'
  | 'pick' | 'place'
  | 'whistle' | 'bounce' | 'goal' | 'cheer' | 'groan' | 'horn'
  | 'cup' | 'perfect'
  | 'turn' | 'grade'

/**
 * `size` 1 to 4: group, main round, quarter-final, semi-final. For `grade`, 2 adds the chord, from an A upwards.
 * `step`: semitones up or down. `soft`: dB less.
 */
export interface How { size?: 1 | 2 | 3 | 4; step?: number; soft?: number }

/** What may sound at once. The stand and the air have one voice each, and a new one takes over in so many milliseconds. */
const GROUPS = { stand: { most: 1, fade: 120 }, air: { most: 1, fade: 20 }, floor: { most: 3, fade: 15 } } as const
type Group = keyof typeof GROUPS
const GROUP: Partial<Record<Sound, Group>> = { cheer: 'stand', groan: 'stand', cup: 'stand', perfect: 'stand', whistle: 'air', horn: 'air' }
/** The same sound twice within so many seconds is an accident. */
const AGAIN = 0.045
/** A context that hasn't started so many milliseconds after a tap won't. The next tap gets a new one. */
const PATIENCE = 2000
/** With nothing to play for so long the loudspeaker is let go. Longer than any silence in a spin, a run or a reveal. */
const REST = 10_000
/** A sound that had to wait for the loudspeaker is still on time after so many milliseconds. Later it is dropped. */
const LATE = 150

interface Voice extends Take { name: Sound; group: Group; from: number; leaving?: boolean }
interface Hall { ctx: AudioContext; mix: AudioNode; voices: Voice[] }

let hall: Hall | null = null
/** Noise and people belong to no context, so a new one can have them too. */
let stock: Stock | null = null
let cheers = 0
/** When a tap first asked the context to run, if it doesn't yet. */
let asked: number | null = null
/** The newest sound that came while the context was on its way. */
let waiting: { name: Sound; how: How; at: number } | null = null
let idle: ReturnType<typeof setTimeout> | undefined
/** The context looks fine and is silent. */
let dead = false
/** The clock of the context at the last sound. If it stands still, nothing can be heard. */
let clock = { audio: -1, wall: 0 }

/** Safari only, and in no type library yet. */
const session = () => (navigator as { audioSession?: { type: string } }).audioSession

function open(): Hall | null {
  if (typeof AudioContext === 'undefined') return null
  // Follows the silent switch, and the music somebody is listening to goes on. It has to be said before there is a context.
  const safari = session()
  if (safari) safari.type = 'ambient'
  const ctx = new AudioContext()
  if (!stock) {
    stock = { noise: makeNoise(ctx) }
    void fill(stock).catch(() => { /* a cheer without single voices in it */ })
  }
  return { ctx, mix: mixer(ctx), voices: [] }
}

/** An old context on its way out. The next one has to wait for it, or an iPhone goes on with the old session. */
let closing: Promise<unknown> | null = null
function close({ ctx }: Hall) {
  hall = null
  dead = false
  asked = null
  clock = { audio: -1, wall: 0 }
  const safari = session()
  if (safari) safari.type = 'auto'
  closing = Promise.race([ctx.close(), new Promise((done) => setTimeout(done, 300))]).catch(() => { /* gone already */ }).finally(() => { closing = null })
}

/**
 * Gets the context to run. Safari only starts one for the first time while a tap or a key is being handled, and leaves the
 * question open otherwise. So only a tap (`tapped`) starts the clock for giving up: a context that was never asked in one
 * isn't broken, and throwing it away would take the next tap for closing it, and so on for ever.
 */
async function wake(tapped = false) {
  if (!soundOn() || document.hidden) return
  if (hall?.ctx.state === 'running') asked = null
  if (hall && (dead || (asked !== null && performance.now() - asked > PATIENCE))) close(hall)
  // By the time the old one is gone the tap is over.
  if (closing) { await closing; tapped = false }
  hall ??= open()
  if (!hall || hall.ctx.state === 'running') return
  if (tapped) asked ??= performance.now()
  await hall.ctx.resume()
  asked = null
  rest()
  const next = waiting
  waiting = null
  if (next && performance.now() - next.at < LATE) play(next.name, next.how)
}

function onTouch() {
  if (navigator.userActivation?.isActive !== false) wake(true).catch(() => { /* at the next one */ })
}
// Four of them, because browsers don't agree on what a tap is, and because a spin and doubleTap.ts stop clicks.
for (const event of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(event, onTouch, { capture: true, passive: true })
// A context that has played before may start again at any time. The finger comes down a moment before the tap counts, and
// that is enough to have the loudspeaker back for it.
window.addEventListener('pointerdown', () => onReturn(), { capture: true, passive: true })

/** Nothing left to play: then the phone doesn't have to keep a loudspeaker open. At once if nobody is listening, otherwise after a while. */
function rest() {
  clearTimeout(idle)
  if (!hall || hall.voices.length) return
  const sleep = () => { if (hall && !hall.voices.length) void hall.ctx.suspend().catch(() => { /* gone already */ }) }
  if (document.hidden || !soundOn()) sleep()
  else idle = setTimeout(sleep, REST)
}

document.addEventListener('visibilitychange', () => {
  if (!hall) return
  if (document.hidden) {
    hush(10)
    // An iPhone that was in the background for a moment can take the old session for a running one and stay silent (seen
    // by others with iOS 27.2 and "ambient"). It gets a new context, after a while because at once is too early.
    dead ||= !!session()
  } else if (dead) setTimeout(onReturn, 1000)
  else onReturn()
})
const onReturn = () => { if (hall) wake().catch(() => { /* at the next tap */ }) }

function fade(voice: Voice, ms: number, now: number) {
  const { gain } = voice.out
  const end = now + Math.max(ms, 5) / 1000
  const level = gain.value
  gain.cancelScheduledValues(now)
  gain.setValueAtTime(level, now)
  gain.linearRampToValueAtTime(0, end)
  voice.sources.forEach((s) => s.stop(end + 0.01))
  voice.leaving = true
}

/** Plays a sound, if there is a reason to and a way. */
export function play(name: Sound, how: How = {}) {
  try {
    if (!hall || !stock || !soundOn() || document.hidden) return
    if (hall.ctx.state !== 'running') {
      // It is resting, and nobody has touched the screen for this one: a click can also come from a screen reader.
      waiting = { name, how, at: performance.now() }
      onReturn()
      return
    }
    const { ctx, voices } = hall
    const now = ctx.currentTime
    const wall = performance.now()
    if (now === clock.audio && wall - clock.wall > 500) { dead = true; return }
    clock = { audio: now, wall }

    const group = GROUP[name] ?? 'floor'
    const ringing = voices.filter((v) => !v.leaving && v.end > now)
    if (ringing.some((v) => v.name === name && now - v.from < AGAIN)) return
    const others = ringing.filter((v) => v.group === group)
    const { most, fade: ms } = GROUPS[group]
    others.slice(0, Math.max(others.length - most + 1, 0)).forEach((v) => fade(v, ms, now))

    // A moment ahead, so that the beginning isn't over before the first sample is counted.
    const take = make(ctx, hall.mix, stock, name, how, group === 'stand' ? cheers++ : 0, now + 0.005)
    const voice: Voice = { ...take, name, group, from: now }
    voices.push(voice)
    let left = take.sources.length
    take.sources.forEach((s) => {
      s.onended = () => {
        if (--left) return
        take.out.disconnect()
        voices.splice(voices.indexOf(voice), 1)
        rest()
      }
    })
  } catch { /* the game goes on */ }
}

/** Everything that rings fades out. */
export function hush(ms = 80) {
  try {
    waiting = null
    if (!hall) return
    const now = hall.ctx.currentTime
    hall.voices.forEach((v) => fade(v, ms, now))
    rest()
  } catch { /* the game goes on */ }
}

const FEEL: Partial<Record<Sound, Parameters<typeof haptic>[0]>> = {
  land: 'light', legend: 'medium', pick: 'light', place: 'medium', goal: 'light', cheer: 'light', groan: 'light', cup: 'win', perfect: 'win', turn: 'light', grade: 'medium',
}

/** Sound and haptic together. The haptic is there when the sound is off, too. */
export function cue(name: Sound, how?: How) {
  const feel = FEEL[name]
  if (feel) haptic(feel)
  play(name, how)
}

function switchSound(on: boolean) {
  setSound(on)
  if (!on) return hush(60)
  // So that you hear it works, also when this is the very tap that starts everything.
  wake(true).then(() => play('bounce')).catch(() => { /* no sound, no word about it */ })
}

/** Whether there is sound, and the way to change it. It is remembered. */
export const useSound = () => [soundOn(useSave()), switchSound] as const
