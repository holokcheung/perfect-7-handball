// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../data/game.json', async () => ({ default: (await import('../engine/fixture')).fixture }))
const haptic = vi.hoisted(() => vi.fn())
vi.mock('../native', async (original) => ({ ...(await original<typeof import('../native')>()), haptic }))

const KEY = 'perfect-seven'
const saved = () => JSON.parse(localStorage.getItem(KEY) ?? '{}')

/*
 * A stand-in for Web Audio, which jsdom doesn't have. It plays nothing, but it knows what is connected, when it stops,
 * and what would still be ringing. Time only passes when a test says so.
 */
class Param {
  value = 1
  fading = false
  setValueAtTime() { return this }
  exponentialRampToValueAtTime() { return this }
  linearRampToValueAtTime(to: number) { this.fading ||= this.cancelled && to === 0; return this }
  cancelled = false
  cancelScheduledValues() { this.cancelled = true; return this }
}
class Node_ {
  gain = new Param(); frequency = new Param(); Q = new Param(); pan = new Param(); detune = new Param(); playbackRate = new Param()
  threshold = new Param(); ratio = new Param(); knee = new Param(); attack = new Param(); release = new Param()
  type = ''; loop = false; buffer: unknown = null; curve: unknown = null
  connect(to: unknown) { return to }
  disconnect() {}
}
class Source extends Node_ {
  onended: (() => void) | null = null
  till = Infinity
  over = false
  start() {}
  stop(at: number) { this.till = at }
}
class Base {
  sources: Source[] = []
  gains: Node_[] = []
  destination = new Node_()
  currentTime = 0
  sampleRate = 100
  createOscillator() { const s = new Source(); this.sources.push(s); return s }
  createBufferSource() { return this.createOscillator() }
  createGain() { const g = new Node_(); this.gains.push(g); return g }
  createBiquadFilter() { return new Node_() }
  createDynamicsCompressor() { return new Node_() }
  createWaveShaper() { return new Node_() }
  createStereoPanner() { return new Node_() }
  createBuffer(_: number, length: number) { return { getChannelData: () => new Float32Array(length) } }
}
class Offline extends Base { startRendering() { return Promise.resolve({}) } }
class Live extends Base {
  static all: Live[] = []
  static session: { type: string } | undefined
  /** What the browser does when it is asked to start. 'taps' is Safari: only while a tap is being handled, otherwise it says nothing. */
  static answer: 'runs' | 'hangs' | 'refuses' | 'taps' = 'runs'
  static tapping = false
  state: string = 'suspended'
  resumed = 0
  madeAs = Live.session?.type
  constructor() { super(); Live.all.push(this) }
  resume() {
    this.resumed++
    if (Live.answer === 'hangs' || (Live.answer === 'taps' && !Live.tapping)) return new Promise<void>(() => {})
    if (Live.answer === 'refuses') return Promise.reject(new Error('not allowed'))
    this.state = 'running'
    return Promise.resolve()
  }
  suspend() { this.state = 'suspended'; return Promise.resolve() }
  close() { this.state = 'closed'; return new Promise<void>((done) => { if (Live.closing) setTimeout(done, Live.closing); else done() }) }
  /** How long that takes. */
  static closing = 0
  /** Lets time pass and ends what is over. */
  pass(seconds: number) {
    this.currentTime += seconds
    for (const s of this.sources) if (!s.over && s.till <= this.currentTime) { s.over = true; s.onended?.() }
  }
  /** How many sounds were started, each with one gain of its own that is there for fading. */
  get fading() { return this.gains.filter((g) => g.gain.fading).length }
}

let sound: typeof import('./sound')
let store: typeof import('./store')
let Button: typeof import('./SoundButton').SoundButton
/** What was really started, by name. */
let made: string[] = []
const played = () => made
let added: [EventTarget, Parameters<typeof window.addEventListener>][] = []

/** Loads the game afresh, as if the page had just been opened. The one before stops listening. */
async function open() {
  for (const [on, args] of added.splice(0)) on.removeEventListener(args[0], args[1], args[2])
  const watched = [window, document].map((on) => [on, vi.spyOn(on as Window, 'addEventListener')] as const)
  vi.resetModules()
  const recipes = await import('./soundRecipes')
  const real = recipes.make
  made = []
  vi.spyOn(recipes, 'make').mockImplementation((...args) => { made.push(args[3]); return real(...args) })
  sound = await import('./sound')
  store = await import('./store')
  Button = (await import('./SoundButton')).SoundButton
  for (const [on, spy] of watched) {
    added.push(...spy.mock.calls.map((args) => [on, args] as (typeof added)[number]))
    spy.mockRestore()
  }
}
const tap = () => act(async () => { window.dispatchEvent(new Event('pointerup')) })
const hide = (hidden: boolean) => act(async () => {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden)
  document.dispatchEvent(new Event('visibilitychange'))
})
const now = () => Live.all.at(-1)!

beforeEach(() => {
  localStorage.clear()
  haptic.mockClear()
  Live.all = []
  Live.answer = 'runs'
  Live.closing = 0
  Live.session = undefined
  vi.stubGlobal('AudioContext', Live)
  vi.stubGlobal('OfflineAudioContext', Offline)
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(navigator, 'audioSession')
})

describe('A browser without sound', () => {
  const everything = () => {
    sound.play('cup')
    sound.cue('land')
    sound.hush()
  }

  it('plays the game in silence', async () => {
    vi.stubGlobal('AudioContext', undefined)
    await open()
    await tap()
    expect(everything).not.toThrow()
    render(<Button />)
    await act(async () => { fireEvent.click(screen.getByRole('button')); })
    await act(async () => { fireEvent.click(screen.getByRole('button')); })
    expect(screen.getByRole('button').getAttribute('aria-pressed')).toBe('true')
  })

  it('says nothing when the browser refuses, breaks or can\'t render ahead', async () => {
    const complain = vi.spyOn(console, 'error')
    Live.answer = 'refuses'
    await open()
    await tap()
    expect(everything).not.toThrow()
    expect(played()).toEqual([])

    vi.stubGlobal('AudioContext', class { constructor() { throw new Error('no more of them') } })
    await open()
    await tap()
    expect(everything).not.toThrow()

    vi.stubGlobal('AudioContext', Live)
    vi.stubGlobal('OfflineAudioContext', undefined)
    Live.answer = 'runs'
    await open()
    await tap()
    sound.play('cheer')
    expect(played()).toEqual(['cheer'])
    expect(complain).not.toHaveBeenCalled()
  })
})

describe('When there is sound', () => {
  it('waits for the first tap, and drops what came before it', async () => {
    await open()
    sound.play('land')
    expect(Live.all).toHaveLength(0)
    await tap()
    expect(Live.all).toHaveLength(1)
    expect(played()).toEqual([])
    sound.play('land')
    expect(played()).toEqual(['land'])
    await tap()
    expect(Live.all).toHaveLength(1)
  })

  it('plays nothing in a hidden tab, and goes on when it is back', async () => {
    await open()
    await tap()
    sound.play('cup')
    await hide(true)
    expect(now().fading).toBe(1)
    now().pass(0.1)
    expect(now().state).toBe('suspended')
    sound.play('land')
    await tap()
    expect(now().state).toBe('suspended')
    await hide(false)
    expect(now().state).toBe('running')
    expect(played()).toEqual(['cup'])
  })

  it('tries again with every tap after a phone call, and takes a new context if the old one never starts', async () => {
    vi.useFakeTimers({ toFake: ['performance', 'setTimeout'] })
    await open()
    await tap()
    now().state = 'interrupted'
    Live.answer = 'hangs'
    await tap()
    await tap()
    expect(now().resumed).toBe(3)
    vi.advanceTimersByTime(2500)
    Live.answer = 'runs'
    await tap()
    expect(Live.all.map((c) => c.state)).toEqual(['closed', 'running'])
  })

  it('on an iPhone follows the silent switch, and gets a new context after the background', async () => {
    vi.useFakeTimers({ toFake: ['performance', 'setTimeout'] })
    Live.session = { type: 'auto' }
    Object.defineProperty(navigator, 'audioSession', { value: Live.session, configurable: true })
    await open()
    await tap()
    expect(now().madeAs).toBe('ambient')
    await hide(true)
    await hide(false)
    expect(Live.all).toHaveLength(1)
    await act(async () => { await vi.advanceTimersByTimeAsync(1000) })
    expect(Live.all.map((c) => c.state)).toEqual(['closed', 'running'])
    expect(now().madeAs).toBe('ambient')
    expect(Live.session.type).toBe('ambient')
  })
})

describe('Safari, after the app was in the background', () => {
  /** A real tap: three events, and only while each of them is handled may a context start. */
  const finger = async (kinds = ['pointerup', 'touchend', 'click']) => {
    for (const kind of kinds) {
      Live.tapping = true
      window.dispatchEvent(new Event(kind))
      Live.tapping = false
      await vi.advanceTimersByTimeAsync(5)
    }
  }

  // Every 3 seconds is somebody who reads the list of players. He was the one who never got his sound back.
  it.each([[1000, 5], [1000, 60], [3000, 5], [3000, 60]])('has sound again with the next tap, one every %i ms, closing takes %i ms', async (every, closing) => {
    vi.useFakeTimers({ toFake: ['performance', 'setTimeout', 'clearTimeout'] })
    Live.answer = 'taps'
    Live.closing = closing
    Live.session = { type: 'auto' }
    Object.defineProperty(navigator, 'audioSession', { value: Live.session, configurable: true })
    await open()
    await finger()
    expect(now().state).toBe('running')
    await hide(true)
    await hide(false)
    await vi.advanceTimersByTimeAsync(4000)
    expect(now().state).toBe('suspended')
    await finger()
    expect(now().state).toBe('running')
    for (let i = 0; i < 4; i++) { await vi.advanceTimersByTimeAsync(every); await finger() }
    expect(Live.all.map((c) => c.state)).toEqual(['closed', 'running'])
  })
})

describe('The loudspeaker', () => {
  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['performance', 'setTimeout', 'clearTimeout'] })
    await open()
    await tap()
  })
  const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms)
  const down = () => window.dispatchEvent(new Event('pointerdown'))

  it('is let go when nothing has played for ten seconds, and is back before the next tap counts', async () => {
    await wait(9900)
    expect(now().state).toBe('running')
    await wait(200)
    expect(now().state).toBe('suspended')
    await act(async () => { down() })
    expect(now().state).toBe('running')
    sound.play('pick')
    expect(played()).toEqual(['pick'])
    expect(Live.all).toHaveLength(1)
  })

  it('stays as long as something plays, however long that is', async () => {
    for (let i = 0; i < 30; i++) { sound.play('bounce'); now().pass(0.2); await wait(1300) }
    expect(now().state).toBe('running')
    // One that is still ringing isn't cut off either.
    await wait(5000)
    sound.play('cup')
    await wait(6000)
    expect(now().state).toBe('running')
    now().pass(5)
    await wait(10_100)
    expect(now().state).toBe('suspended')
  })

  it('is also back for a sound that comes without a tap', async () => {
    await wait(11_000)
    expect(now().state).toBe('suspended')
    sound.play('grade', { size: 2 })
    await wait(0)
    expect(now().state).toBe('running')
    expect(played()).toEqual(['grade'])
    // But not with the sound off.
    await wait(1000)
    now().pass(5)
    await act(async () => { store.setSound(false) })
    await wait(11_000)
    sound.play('grade')
    await wait(0)
    expect(now().state).toBe('suspended')
  })

  it('plays a sound that had to wait for it for a moment, and drops one that had to wait too long', async () => {
    const wakes = (ms: number) => {
      vi.spyOn(now(), 'resume').mockImplementation(() => new Promise((done) => { setTimeout(() => { now().state = 'running'; done() }, ms) }))
    }
    await wait(11_000)
    wakes(60)
    down()
    sound.play('pick')
    await wait(50)
    expect(played()).toEqual([])
    await wait(20)
    expect(played()).toEqual(['pick'])

    now().pass(5)
    await wait(11_000)
    wakes(400)
    down()
    sound.play('place')
    await wait(500)
    expect(now().state).toBe('running')
    expect(played()).toEqual(['pick'])
  })
})

describe('Many sounds at once', () => {
  beforeEach(async () => { await open(); await tap() })

  it('never plays the same one twice within 45 ms', () => {
    sound.play('tick')
    sound.play('tick')
    now().pass(0.02)
    sound.play('tick')
    expect(played()).toEqual(['tick'])
    now().pass(0.03)
    sound.play('tick')
    expect(played()).toEqual(['tick', 'tick'])
  })

  it('keeps three on the floor and lets the oldest go', () => {
    for (const name of ['land', 'legend', 'goal', 'grade', 'place'] as const) sound.play(name)
    expect(played()).toHaveLength(5)
    expect(now().fading).toBe(2)
  })

  it('has one stand and one referee: the new one takes over', () => {
    sound.play('cheer')
    sound.play('whistle')
    expect(now().fading).toBe(0)
    sound.play('groan')
    expect(now().fading).toBe(1)
    sound.play('horn')
    expect(now().fading).toBe(2)
  })

  it('leaves nothing behind, however long it goes on', () => {
    for (let i = 0; i < 400; i++) { sound.play(i % 9 ? 'bounce' : 'cheer'); now().pass(0.05) }
    now().pass(5)
    expect(now().sources.every((s) => s.over)).toBe(true)
    // Everything is over, so there is nothing to fade.
    const before = now().fading
    sound.hush()
    expect(now().fading).toBe(before)
  })

  it('fades everything out for a skip, and the outcome rings on', () => {
    sound.play('cheer')
    sound.play('bounce')
    sound.hush(80)
    sound.play('cup')
    expect(now().fading).toBe(2)
    now().pass(0.2)
    expect(now().sources.some((s) => !s.over)).toBe(true)
  })
})

describe('The button', () => {
  const button = () => screen.getByRole('button', { name: 'Sound' })
  const press = () => act(async () => { fireEvent.click(button()) })

  it('starts with sound, also with a saved game from before there was any', async () => {
    localStorage.setItem(KEY, JSON.stringify({ v: 1, lang: 'en', settings: { kind: 'club', pool: 'now', style: 'open' } }))
    await open()
    render(<Button />)
    expect(button().getAttribute('aria-pressed')).toBe('true')
    expect(store.soundOn()).toBe(true)
  })

  it('turns it off, remembers that, and keeps it through a fresh start', async () => {
    await open()
    await tap()
    render(<Button />)
    sound.play('cup')
    await press()
    expect(button().getAttribute('aria-pressed')).toBe('false')
    expect(saved().sound).toBe(false)
    expect(now().fading).toBe(1)
    now().pass(0.2)
    expect(now().state).toBe('suspended')
    sound.play('land')
    expect(played()).toEqual(['cup'])

    const { wipe } = await import('./storage')
    wipe()
    expect(saved().sound).toBe(false)
    cleanup()
    Live.all = []
    await open()
    await tap()
    render(<Button />)
    expect(button().getAttribute('aria-pressed')).toBe('false')
    // Off costs nothing: there isn't even a context.
    expect(Live.all).toHaveLength(0)
  })

  it('plays a bounce when it is turned on, also when that is the first tap of all', async () => {
    localStorage.setItem(KEY, JSON.stringify({ v: 1, sound: false }))
    await open()
    render(<Button />)
    await press()
    expect(saved()).not.toHaveProperty('sound')
    expect(played()).toEqual(['bounce'])
  })

  it('takes nonsense in the saved game for on', async () => {
    localStorage.setItem(KEY, JSON.stringify({ v: 1, sound: 'no' }))
    await open()
    expect(store.soundOn()).toBe(true)
  })

  it('follows another tab', async () => {
    await open()
    render(<Button />)
    localStorage.setItem(KEY, JSON.stringify({ v: 1, sound: false }))
    act(() => { window.dispatchEvent(new StorageEvent('storage', { key: KEY })) })
    expect(button().getAttribute('aria-pressed')).toBe('false')
  })

  it('leaves the haptics alone', async () => {
    localStorage.setItem(KEY, JSON.stringify({ v: 1, sound: false }))
    await open()
    sound.cue('land')
    sound.cue('perfect')
    sound.cue('whistle')
    expect(haptic.mock.calls).toEqual([['light'], ['win']])
  })
})
